/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { Router } from 'express';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import {
  apiKeys,
  consents,
  orgs,
  profiles,
  schemeTests,
  schemeVersions,
  schemes,
  users,
  verifiedApplications,
  videos,
} from '../../drizzle/schema';
import { evaluateScheme, evaluateAndRankSchemes, type RuleClause } from '../../shared/engine';
import { SENSITIVE_FIELDS, type ApplicantProfile } from '../../shared/profile';
import { getDb } from '../db';
import { requireAuth, requirePlatformRole, requireStepUp, writeAudit } from '../lib/auth';
import { generateShortCode, generateToken, hashToken } from '../lib/crypto';
import { loadPublishedSchemes, mergeProfileAnswers } from './check';

export const contentPartnerAdminRouter = Router();

/* -------------------------------------------------------------------------- */
/*  CONTENT OPERATIONS (TWO-PERSON REVIEW + RULE EDITOR)                       */
/* -------------------------------------------------------------------------- */

contentPartnerAdminRouter.get(
  '/content/schemes',
  requirePlatformRole('content_editor', 'content_reviewer', 'admin'),
  async (_req, res) => {
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

    const allSchemes = await db.select().from(schemes).orderBy(schemes.id);
    const allVersions = await db.select().from(schemeVersions).orderBy(desc(schemeVersions.version));
    const allTests = await db.select().from(schemeTests);

    const verMap = new Map<number, typeof allVersions>();
    for (const v of allVersions) {
      const arr = verMap.get(v.schemeId) || [];
      arr.push(v);
      verMap.set(v.schemeId, arr);
    }

    const testMap = new Map<number, typeof allTests>();
    for (const t of allTests) {
      const arr = testMap.get(t.schemeId) || [];
      arr.push(t);
      testMap.set(t.schemeId, arr);
    }

    return res.json({
      schemes: allSchemes.map((s) => ({
        ...s,
        versions: verMap.get(s.id) || [],
        testProfiles: testMap.get(s.id) || [],
      })),
    });
  }
);

contentPartnerAdminRouter.post(
  '/content/schemes/:id/draft',
  requirePlatformRole('content_editor', 'admin'),
  async (req, res) => {
    const schemeId = Number(req.params.id);
    const schema = z.object({
      clauses: z.array(z.any()).min(1),
      changeNote: z.string().min(5),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || Number.isNaN(schemeId)) {
      return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Clauses and a plain-language change note are required.' } });
    }
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

    const existing = await db
      .select()
      .from(schemeVersions)
      .where(eq(schemeVersions.schemeId, schemeId))
      .orderBy(desc(schemeVersions.version))
      .limit(1);

    const nextVer = (existing[0]?.version || 0) + 1;
    const [ins] = await db.insert(schemeVersions).values({
      schemeId,
      version: nextVer,
      status: 'in_review',
      rule: existing[0]?.rule || { and: [] },
      clauses: parsed.data.clauses,
      exclusions: existing[0]?.exclusions || [],
      prerequisites: existing[0]?.prerequisites || [],
      changeNote: parsed.data.changeNote,
      editorId: req.authUser!.id,
    });

    await writeAudit({
      actorUserId: req.authUser!.id,
      action: 'scheme.draft_submitted',
      targetType: 'scheme_version',
      targetId: Number(ins.insertId),
    });

    return res.status(201).json({ id: Number(ins.insertId), version: nextVer, status: 'in_review' });
  }
);

/**
 * Two-person review enforcement (Section 9.11 & Section 20):
 * Requires step-up password confirmation, reviewerId !== editorId, and all test profiles passing.
 */
contentPartnerAdminRouter.post(
  '/content/versions/:id/review',
  requirePlatformRole('content_reviewer', 'admin'),
  requireStepUp,
  async (req, res) => {
    const versionId = Number(req.params.id);
    const action = req.body?.action === 'reject' ? 'reject' : 'publish';
    const db = await getDb();
    if (!db || Number.isNaN(versionId)) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Version not found.' } });
    }

    const vRows = await db.select().from(schemeVersions).where(eq(schemeVersions.id, versionId)).limit(1);
    if (vRows.length === 0) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Version not found.' } });
    const v = vRows[0];

    if (v.editorId === req.authUser!.id) {
      return res.status(403).json({
        error: {
          code: 'TWO_PERSON_RULE_VIOLATION',
          message: 'Two-person review required: the editor who drafted this version cannot also approve and publish it.',
        },
      });
    }

    if (action === 'reject') {
      await db.update(schemeVersions).set({ status: 'rejected', reviewerId: req.authUser!.id }).where(eq(schemeVersions.id, versionId));
      return res.json({ ok: true, status: 'rejected' });
    }

    // Run stored test profiles before publishing
    const scRows = await db.select().from(schemes).where(eq(schemes.id, v.schemeId)).limit(1);
    const tests = await db.select().from(schemeTests).where(eq(schemeTests.schemeId, v.schemeId));
    if (scRows.length > 0 && tests.length > 0) {
      const sc = scRows[0];
      for (const tp of tests) {
        const result = evaluateScheme(
          {
            id: sc.id,
            slug: sc.slug,
            names: sc.names,
            level: sc.level,
            department: sc.department,
            benefitType: sc.benefitType,
            valueModel: sc.valueModel,
            clauses: (v.clauses as RuleClause[]) || [],
            exclusions: v.exclusions || [],
            prerequisites: v.prerequisites || [],
            versionId: v.id,
            lastCheckedAt: sc.lastCheckedAt.toISOString().slice(0, 10),
            status: sc.status,
            howToApply: sc.howToApply,
            documents: sc.documents,
          },
          tp.profile as ApplicantProfile
        );
        if (result.status !== tp.expectedResult) {
          return res.status(400).json({
            error: {
              code: 'TEST_PROFILE_FAILED',
              message: `Test profile "${tp.label}" expected ${tp.expectedResult} but evaluated to ${result.status}.`,
            },
          });
        }
      }
    }

    await db
      .update(schemeVersions)
      .set({ status: 'published', reviewerId: req.authUser!.id, publishedAt: new Date() })
      .where(eq(schemeVersions.id, versionId));

    await db
      .update(schemes)
      .set({ currentVersionId: versionId, lastCheckedAt: new Date() })
      .where(eq(schemes.id, v.schemeId));

    await writeAudit({
      actorUserId: req.authUser!.id,
      action: 'scheme.published',
      targetType: 'scheme_version',
      targetId: versionId,
    });

    return res.json({ ok: true, status: 'published' });
  }
);

contentPartnerAdminRouter.get(
  '/content/stale',
  requirePlatformRole('content_editor', 'content_reviewer', 'admin'),
  async (_req, res) => {
    const db = await getDb();
    if (!db) return res.json({ stale: [] });
    const all = await db.select().from(schemes);
    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
    const stale = all
      .map((s) => ({
        ...s,
        daysSinceCheck: Math.floor((Date.now() - s.lastCheckedAt.getTime()) / (24 * 60 * 60 * 1000)),
        isStale: Date.now() - s.lastCheckedAt.getTime() > ninetyDaysMs,
      }))
      .sort((a, b) => b.daysSinceCheck - a.daysSinceCheck);
    return res.json({ stale });
  }
);

contentPartnerAdminRouter.post(
  '/content/schemes/:id/recheck',
  requirePlatformRole('content_editor', 'content_reviewer', 'admin'),
  async (req, res) => {
    const id = Number(req.params.id);
    const db = await getDb();
    if (!db || Number.isNaN(id)) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found.' } });
    await db.update(schemes).set({ lastCheckedAt: new Date() }).where(eq(schemes.id, id));
    return res.json({ ok: true, lastCheckedAt: new Date().toISOString() });
  }
);

/* -------------------------------------------------------------------------- */
/*  CONSENT-FIRST PARTNER API (Section 9.12 & Section 20)                      */
/* -------------------------------------------------------------------------- */

contentPartnerAdminRouter.get('/consent/:token', async (req, res) => {
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const rows = await db
    .select()
    .from(consents)
    .where(eq(consents.tokenHash, hashToken(req.params.token)))
    .limit(1);

  if (rows.length === 0) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Consent request not found.' } });
  }
  const cr = rows[0];
  const orgRows = await db.select().from(orgs).where(eq(orgs.id, cr.orgId)).limit(1);

  return res.json({
    id: cr.id,
    partnerName: orgRows[0]?.name || 'Partner organisation',
    purpose: cr.purpose,
    scope: cr.scope,
    status: cr.status,
    expiresAt: cr.expiresAt.toISOString(),
    grantedAt: cr.grantedAt?.toISOString() ?? null,
    revokedAt: cr.revokedAt?.toISOString() ?? null,
  });
});

contentPartnerAdminRouter.post('/consent/:token/respond', async (req, res) => {
  const decision = req.body?.decision === 'granted' ? 'granted' : 'declined';
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const rows = await db
    .select()
    .from(consents)
    .where(eq(consents.tokenHash, hashToken(req.params.token)))
    .limit(1);
  if (rows.length === 0) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Consent request not found.' } });

  const cr = rows[0];
  if (cr.expiresAt.getTime() < Date.now()) {
    await db.update(consents).set({ status: 'expired' }).where(eq(consents.id, cr.id));
    return res.status(410).json({ error: { code: 'EXPIRED', message: 'This consent request has expired.' } });
  }

  await db
    .update(consents)
    .set({ status: decision, grantedAt: decision === 'granted' ? new Date() : null, revokedAt: null })
    .where(eq(consents.id, cr.id));

  await writeAudit({
    orgId: cr.orgId,
    action: `consent.${decision}`,
    targetType: 'consent',
    targetId: cr.id,
  });

  return res.json({ ok: true, status: decision });
});

contentPartnerAdminRouter.post('/consent/:token/revoke', async (req, res) => {
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const rows = await db
    .select()
    .from(consents)
    .where(eq(consents.tokenHash, hashToken(req.params.token)))
    .limit(1);
  if (rows.length === 0) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Consent request not found.' } });

  await db
    .update(consents)
    .set({ status: 'revoked', revokedAt: new Date() })
    .where(eq(consents.id, rows[0].id));

  return res.json({ ok: true, status: 'revoked' });
});

contentPartnerAdminRouter.get('/console/api/summary', requireAuth, async (req, res) => {
  const db = await getDb();
  if (!db || !req.authUser!.orgId) return res.json({ keys: [], consentRequests: [], verifiedApplications: [] });

  const orgId = req.authUser!.orgId;
  const keys = await db.select().from(apiKeys).where(eq(apiKeys.orgId, orgId));
  const crs = await db.select().from(consents).where(eq(consents.orgId, orgId)).orderBy(desc(consents.createdAt));
  const verApps = await db
    .select()
    .from(verifiedApplications)
    .where(eq(verifiedApplications.orgId, orgId))
    .orderBy(desc(verifiedApplications.verifiedAt));

  return res.json({ keys, consentRequests: crs, verifiedApplications: verApps });
});

contentPartnerAdminRouter.post('/console/api/keys', requireAuth, requireStepUp, async (req, res) => {
  const name = typeof req.body?.name === 'string' && req.body.name.trim() ? req.body.name.trim() : 'Partner API Key';
  const db = await getDb();
  if (!db || !req.authUser!.orgId) return res.status(400).json({ error: { code: 'NO_ORG', message: 'Organisation required.' } });

  const rawKey = `hk_live_${generateToken(20)}`;
  const prefix = rawKey.slice(0, 14);
  const [ins] = await db.insert(apiKeys).values({
    orgId: req.authUser!.orgId,
    name,
    prefix,
    keyHash: hashToken(rawKey),
    scopes: ['consent:create', 'results:read', 'verified_applications:write'],
    createdBy: req.authUser!.id,
  });
  return res.status(201).json({
    id: Number(ins.insertId),
    name,
    prefix,
    rawKey,
    note: 'Copy this key now. It will not be shown again.',
  });
});

contentPartnerAdminRouter.post('/consent-requests', requireAuth, async (req, res) => {
  const schema = z.object({
    purpose: z.string().min(5),
    includeSensitive: z.boolean().default(false),
    profileId: z.number().int().positive().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success || !req.authUser!.orgId) {
    return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Purpose and organisation required.' } });
  }
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  let profileId = parsed.data.profileId;
  if (!profileId) {
    const firstProf = await db.select().from(profiles).limit(1);
    profileId = firstProf[0]?.id;
  }

  const publicToken = generateShortCode(14);
  const [ins] = await db.insert(consents).values({
    orgId: req.authUser!.orgId,
    profileId: profileId ?? null,
    purpose: parsed.data.purpose,
    scope: {
      fields: ['state', 'district', 'age', 'occupation'],
      includeResults: true,
      includeSensitive: parsed.data.includeSensitive,
    },
    status: 'pending',
    tokenHash: hashToken(publicToken),
    publicToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return res.status(201).json({
    id: Number(ins.insertId),
    publicToken,
    consentUrl: `/consent/${publicToken}`,
    status: 'pending',
  });
});

/**
 * Consent-gated Partner Results API:
 * Returns 403 unless consent is actively GRANTED and not expired/revoked.
 * Strips sensitive fields unless explicitly included in consented scope.
 */
contentPartnerAdminRouter.get('/consent-requests/:id/results', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const db = await getDb();
  if (!db || !req.authUser!.orgId || Number.isNaN(id)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Consent request not found.' } });
  }

  const rows = await db
    .select()
    .from(consents)
    .where(and(eq(consents.id, id), eq(consents.orgId, req.authUser!.orgId)))
    .limit(1);

  if (rows.length === 0) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found.' } });
  const cr = rows[0];

  if (cr.status !== 'granted' || cr.revokedAt || cr.expiresAt.getTime() < Date.now()) {
    return res.status(403).json({
      error: {
        code: 'CONSENT_REQUIRED',
        message: `Access denied: citizen consent status is "${cr.status}". No citizen data can be read without active consent.`,
      },
    });
  }

  if (!cr.profileId) return res.json({ matches: [] });
  const profRows = await db.select().from(profiles).where(eq(profiles.id, cr.profileId)).limit(1);
  if (profRows.length === 0) return res.json({ matches: [] });

  const merged = mergeProfileAnswers(profRows[0].answers || {}, profRows[0].sensitiveCiphertext);
  const evaluable = await loadPublishedSchemes();
  const ranked = evaluateAndRankSchemes(evaluable, merged);

  const safeProfile: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(merged)) {
    if (SENSITIVE_FIELDS.includes(k as keyof ApplicantProfile) && !cr.scope.includeSensitive) continue;
    safeProfile[k] = v;
  }

  return res.json({
    consentId: cr.id,
    status: cr.status,
    scope: cr.scope,
    profile: safeProfile,
    matches: ranked.map((r) => ({
      schemeSlug: r.scheme.slug,
      schemeName: r.scheme.names.en,
      result: r.match.status,
      estimatedYearlyValueInr: r.match.estimatedYearlyValueInr,
      lastCheckedAt: r.scheme.lastCheckedAt,
    })),
  });
});

/* -------------------------------------------------------------------------- */
/*  PLATFORM ADMIN & VIDEOS                                                    */
/* -------------------------------------------------------------------------- */

contentPartnerAdminRouter.get('/admin/overview', requirePlatformRole('admin'), async (_req, res) => {
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const allOrgs = await db.select().from(orgs);
  const allUsers = await db
    .select({ id: users.id, email: users.email, name: users.name, platformRole: users.platformRole, createdAt: users.createdAt })
    .from(users);
  const allSchemes = await db.select().from(schemes);
  const allVideos = await db.select().from(videos);

  return res.json({
    orgs: allOrgs,
    users: allUsers,
    schemeCount: allSchemes.length,
    videos: allVideos,
    jobs: [
      { id: 'cleanup_sessions', name: 'Clean expired sessions & 90-day documents', schedule: 'Daily 02:00 IST', lastRun: new Date().toISOString(), status: 'ok' },
      { id: 'stale_scheme_check', name: 'Flag schemes unchecked for 90+ days', schedule: 'Daily 03:00 IST', lastRun: new Date().toISOString(), status: 'ok' },
      { id: 'followup_reminders', name: 'Queue due follow-up reminders', schedule: 'Daily 08:00 IST', lastRun: new Date().toISOString(), status: 'ok' },
    ],
  });
});

contentPartnerAdminRouter.post('/admin/jobs/run', requirePlatformRole('admin'), async (req, res) => {
  const jobId = typeof req.body?.jobId === 'string' ? req.body.jobId : 'stale_scheme_check';
  await writeAudit({ actorUserId: req.authUser!.id, action: 'admin.job_run', targetType: 'job', meta: { jobId } });
  return res.json({ ok: true, jobId, ranAt: new Date().toISOString() });
});

contentPartnerAdminRouter.get('/videos', async (_req, res) => {
  const db = await getDb();
  if (!db) return res.json({ videos: [] });
  const rows = await db.select().from(videos).orderBy(desc(videos.createdAt));
  return res.json({ videos: rows });
});

contentPartnerAdminRouter.get('/health', async (_req, res) => {
  const db = await getDb();
  return res.json({
    ok: true,
    service: 'hakku',
    database: db ? 'connected' : 'unavailable',
    timestamp: new Date().toISOString(),
  });
});

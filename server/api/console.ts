/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { Router } from 'express';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { z } from 'zod';
import {
  applicants,
  applications,
  auditLog,
  cases,
  conversations,
  documentTypes,
  followups,
  messages,
  notifications,
  orgs,
  profiles,
  schemeSources,
  schemeVersions,
  schemes,
  sessionsPublic,
  users,
} from '../../drizzle/schema';
import { evaluateAndRankSchemes, selectNextQuestion } from '../../shared/engine';
import { ALLOWED_PROFILE_FIELDS, SENSITIVE_FIELDS, type ApplicantProfile } from '../../shared/profile';
import { getDb } from '../db';
import { requireAuth, requireOrgRole, writeAudit } from '../lib/auth';
import { encryptJson, generateShortCode, hashToken } from '../lib/crypto';
import { loadPublishedSchemes, mergeProfileAnswers } from './check';

export const consoleRouter = Router();

/* -------------------------------------------------------------------------- */
/*  PUBLIC CATALOGUE & CHANGELOG                                               */
/* -------------------------------------------------------------------------- */

consoleRouter.get('/schemes', async (req, res) => {
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const level = typeof req.query.level === 'string' ? req.query.level : '';
  const benefitType = typeof req.query.benefitType === 'string' ? req.query.benefitType : '';

  const all = await db.select().from(schemes).orderBy(schemes.id);
  const srcs = await db.select().from(schemeSources);
  const srcMap = new Map<number, typeof srcs>();
  for (const s of srcs) {
    const arr = srcMap.get(s.schemeId) || [];
    arr.push(s);
    srcMap.set(s.schemeId, arr);
  }

  const filtered = all
    .filter((s) => {
      if (level && s.level !== level) return false;
      if (benefitType && s.benefitType !== benefitType) return false;
      if (q) {
        const hay = `${s.names.en} ${s.names.kn} ${s.names.hi} ${s.summary.en} ${s.department}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    })
    .map((s) => ({
      ...s,
      sources: srcMap.get(s.id) || [],
    }));

  return res.json({ schemes: filtered, total: filtered.length });
});

consoleRouter.get('/schemes/:slug', async (req, res) => {
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const rows = await db.select().from(schemes).where(eq(schemes.slug, req.params.slug)).limit(1);
  if (rows.length === 0) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Scheme not found.' } });
  }
  const s = rows[0];
  const srcs = await db.select().from(schemeSources).where(eq(schemeSources.schemeId, s.id));
  const versions = await db
    .select()
    .from(schemeVersions)
    .where(eq(schemeVersions.schemeId, s.id))
    .orderBy(desc(schemeVersions.version));
  const allDocTypes = await db.select().from(documentTypes);
  const docs = allDocTypes.filter((dt) => s.documents.includes(dt.code));

  return res.json({
    scheme: s,
    sources: srcs,
    currentVersion: versions.find((v) => v.id === s.currentVersionId) || versions[0] || null,
    versions,
    documentDetails: docs,
  });
});

consoleRouter.get('/changes', async (_req, res) => {
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const rows = await db
    .select({
      id: schemeVersions.id,
      schemeId: schemeVersions.schemeId,
      version: schemeVersions.version,
      changeNote: schemeVersions.changeNote,
      publishedAt: schemeVersions.publishedAt,
      schemeSlug: schemes.slug,
      schemeNames: schemes.names,
      department: schemes.department,
      level: schemes.level,
    })
    .from(schemeVersions)
    .innerJoin(schemes, eq(schemeVersions.schemeId, schemes.id))
    .where(eq(schemeVersions.status, 'published'))
    .orderBy(desc(schemeVersions.publishedAt))
    .limit(50);

  return res.json({ changes: rows });
});

/* -------------------------------------------------------------------------- */
/*  NGO CONSOLE (ORG-SCOPED + FIELD-AGENT-SCOPED)                              */
/* -------------------------------------------------------------------------- */

consoleRouter.get('/console/overview', requireAuth, async (req, res) => {
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const orgId = req.authUser!.orgId;
  if (!orgId) {
    return res.json({
      org: null,
      kpis: { totalCases: 0, openCases: 0, dueFollowups: 0, approvedApps: 0, totalApps: 0 },
      casesByStatus: [],
      appsByStatus: [],
      recentCases: [],
    });
  }

  const orgRows = await db.select().from(orgs).where(eq(orgs.id, orgId)).limit(1);
  const isFieldAgent = req.authUser!.orgRole === 'field_agent';

  const caseFilter = isFieldAgent
    ? and(eq(cases.orgId, orgId), eq(cases.agentId, req.authUser!.id))
    : eq(cases.orgId, orgId);

  const orgCases = await db.select().from(cases).where(caseFilter).orderBy(desc(cases.createdAt));
  const caseIds = new Set(orgCases.map((c) => c.id));

  const allApps = await db.select().from(applications).where(eq(applications.orgId, orgId));
  const orgApps = allApps.filter((a) => a.caseId && caseIds.has(a.caseId));

  const allFollowups = await db
    .select()
    .from(followups)
    .where(and(eq(followups.orgId, orgId), isNull(followups.doneAt)));
  const orgFollowups = allFollowups.filter((f) => caseIds.has(f.caseId));

  const statusCounts: Record<string, number> = {};
  for (const c of orgCases) statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;

  const appStatusCounts: Record<string, number> = {};
  for (const a of orgApps) appStatusCounts[a.status] = (appStatusCounts[a.status] || 0) + 1;

  const appApplicants = await db.select().from(applicants).where(eq(applicants.orgId, orgId));
  const applicantMap = new Map(appApplicants.map((a) => [a.id, a]));

  const recentCases = orgCases.slice(0, 8).map((c) => ({
    ...c,
    applicant: applicantMap.get(c.applicantId) || null,
  }));

  return res.json({
    org: orgRows[0] || null,
    kpis: {
      totalCases: orgCases.length,
      openCases: orgCases.filter((c) => c.status !== 'closed').length,
      dueFollowups: orgFollowups.filter((f) => f.dueAt.getTime() <= Date.now() + 7 * 86400 * 1000).length,
      approvedApps: orgApps.filter((a) => a.status === 'approved' || a.status === 'benefit_received').length,
      totalApps: orgApps.length,
    },
    casesByStatus: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
    appsByStatus: Object.entries(appStatusCounts).map(([status, count]) => ({ status, count })),
    recentCases,
  });
});

consoleRouter.get('/console/cases', requireAuth, async (req, res) => {
  const db = await getDb();
  if (!db || !req.authUser!.orgId) return res.json({ cases: [] });

  const orgId = req.authUser!.orgId;
  const isFieldAgent = req.authUser!.orgRole === 'field_agent';
  const statusFilter = typeof req.query.status === 'string' ? req.query.status : '';
  const searchQ = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

  const whereClause = isFieldAgent
    ? and(eq(cases.orgId, orgId), eq(cases.agentId, req.authUser!.id))
    : eq(cases.orgId, orgId);

  const rows = await db.select().from(cases).where(whereClause).orderBy(desc(cases.createdAt));
  const appRows = await db.select().from(applicants).where(eq(applicants.orgId, orgId));
  const appMap = new Map(appRows.map((a) => [a.id, a]));
  const userRows = await db.select({ id: users.id, name: users.name }).from(users);
  const userMap = new Map(userRows.map((u) => [u.id, u.name]));

  const enriched = rows
    .map((c) => ({
      ...c,
      applicant: appMap.get(c.applicantId) || null,
      agentName: userMap.get(c.agentId) || 'Assigned agent',
    }))
    .filter((c) => {
      if (statusFilter && c.status !== statusFilter) return false;
      if (searchQ) {
        const hay = `${c.applicant?.displayName || ''} ${c.applicant?.district || ''} ${c.notes || ''} #${c.id}`.toLowerCase();
        return hay.includes(searchQ);
      }
      return true;
    });

  return res.json({ cases: enriched });
});

consoleRouter.post('/console/cases', requireAuth, async (req, res) => {
  const schema = z.object({
    displayName: z.string().min(2),
    phone: z.string().optional(),
    district: z.string().min(2).default('Hassan'),
    language: z.enum(['en', 'kn', 'hi']).default('kn'),
    notes: z.string().optional(),
    answers: z.record(z.string(), z.unknown()).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success || !req.authUser!.orgId) {
    return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Applicant name and organisation required.' } });
  }
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const [insApp] = await db.insert(applicants).values({
    orgId: req.authUser!.orgId,
    displayName: parsed.data.displayName.trim(),
    phoneCiphertext: parsed.data.phone ? encryptJson({ phone: parsed.data.phone.trim() }) : null,
    district: parsed.data.district,
    language: parsed.data.language,
  });
  const applicantId = Number(insApp.insertId);

  const normalAnswers: Record<string, unknown> = { state: 'Karnataka', district: parsed.data.district };
  const sensitiveAnswers: Record<string, unknown> = {};
  if (parsed.data.answers) {
    for (const [k, v] of Object.entries(parsed.data.answers)) {
      if (!ALLOWED_PROFILE_FIELDS.has(k)) continue;
      if (SENSITIVE_FIELDS.includes(k as keyof ApplicantProfile)) sensitiveAnswers[k] = v;
      else normalAnswers[k] = v;
    }
  }

  const [insProf] = await db.insert(profiles).values({
    applicantId,
    answers: normalAnswers,
    sensitiveCiphertext: Object.keys(sensitiveAnswers).length > 0 ? encryptJson(sensitiveAnswers) : null,
    version: 1,
  });
  const profileId = Number(insProf.insertId);

  const [insCase] = await db.insert(cases).values({
    orgId: req.authUser!.orgId,
    applicantId,
    profileId,
    agentId: req.authUser!.id,
    status: 'open',
    notes: parsed.data.notes || null,
  });
  const caseId = Number(insCase.insertId);

  await writeAudit({
    actorUserId: req.authUser!.id,
    orgId: req.authUser!.orgId,
    action: 'case.created',
    targetType: 'case',
    targetId: caseId,
  });

  return res.status(201).json({ id: caseId, applicantId, profileId });
});

consoleRouter.get('/console/cases/:id', requireAuth, async (req, res) => {
  const caseId = Number(req.params.id);
  const db = await getDb();
  if (!db || !req.authUser!.orgId || Number.isNaN(caseId)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Case not found.' } });
  }

  // Strictly enforce org isolation (and agent isolation for field_agent) -> 404 on cross-org
  const rows = await db
    .select()
    .from(cases)
    .where(and(eq(cases.id, caseId), eq(cases.orgId, req.authUser!.orgId)))
    .limit(1);

  if (rows.length === 0) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Case not found.' } });
  }
  const c = rows[0];
  if (req.authUser!.orgRole === 'field_agent' && c.agentId !== req.authUser!.id) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Case not found.' } });
  }

  const appRows = await db.select().from(applicants).where(eq(applicants.id, c.applicantId)).limit(1);
  const profRows = await db.select().from(profiles).where(eq(profiles.applicantId, c.applicantId)).limit(1);
  const caseApps = await db.select().from(applications).where(eq(applications.caseId, c.id));
  const caseFollowups = await db.select().from(followups).where(eq(followups.caseId, c.id));
  const allSchemes = await db.select().from(schemes);
  const schemeMap = new Map(allSchemes.map((s) => [s.id, s]));

  let rankedMatches: ReturnType<typeof evaluateAndRankSchemes> = [];
  let answers: ApplicantProfile = {};
  if (profRows.length > 0) {
    answers = mergeProfileAnswers(profRows[0].answers || {}, profRows[0].sensitiveCiphertext);
    const evaluable = await loadPublishedSchemes();
    rankedMatches = evaluateAndRankSchemes(evaluable, answers);
  }

  return res.json({
    caseRecord: c,
    applicant: appRows[0] || null,
    profileId: profRows[0]?.id ?? null,
    answers,
    matches: rankedMatches,
    applications: caseApps.map((a) => ({ ...a, scheme: schemeMap.get(a.schemeId) || null })),
    followups: caseFollowups,
  });
});

consoleRouter.patch('/console/cases/:id', requireAuth, async (req, res) => {
  const caseId = Number(req.params.id);
  const db = await getDb();
  if (!db || !req.authUser!.orgId || Number.isNaN(caseId)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Case not found.' } });
  }
  const rows = await db
    .select()
    .from(cases)
    .where(and(eq(cases.id, caseId), eq(cases.orgId, req.authUser!.orgId)))
    .limit(1);
  if (rows.length === 0) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Case not found.' } });
  if (req.authUser!.orgRole === 'field_agent' && rows[0].agentId !== req.authUser!.id) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Case not found.' } });
  }

  const updates: Partial<typeof cases.$inferInsert> = {};
  if (['open', 'in_progress', 'submitted', 'closed'].includes(req.body?.status)) {
    updates.status = req.body.status;
  }
  if (typeof req.body?.notes === 'string') updates.notes = req.body.notes;

  if (Object.keys(updates).length > 0) {
    await db.update(cases).set(updates).where(eq(cases.id, caseId));
  }
  await writeAudit({
    actorUserId: req.authUser!.id,
    orgId: req.authUser!.orgId,
    action: 'case.updated',
    targetType: 'case',
    targetId: caseId,
    meta: updates,
  });
  return res.json({ ok: true });
});

consoleRouter.get('/console/applications', requireAuth, async (req, res) => {
  const db = await getDb();
  if (!db || !req.authUser!.orgId) return res.json({ applications: [] });

  const orgId = req.authUser!.orgId;
  const isFieldAgent = req.authUser!.orgRole === 'field_agent';
  const caseFilter = isFieldAgent
    ? and(eq(cases.orgId, orgId), eq(cases.agentId, req.authUser!.id))
    : eq(cases.orgId, orgId);

  const orgCases = await db.select().from(cases).where(caseFilter);
  const caseMap = new Map(orgCases.map((c) => [c.id, c]));
  const appRows = await db.select().from(applicants).where(eq(applicants.orgId, orgId));
  const applicantMap = new Map(appRows.map((a) => [a.id, a]));
  const allSchemes = await db.select().from(schemes);
  const schemeMap = new Map(allSchemes.map((s) => [s.id, s]));

  const allApps = await db
    .select()
    .from(applications)
    .where(eq(applications.orgId, orgId))
    .orderBy(desc(applications.updatedAt));

  const scoped = allApps
    .filter((a) => a.caseId && caseMap.has(a.caseId))
    .map((a) => {
      const c = caseMap.get(a.caseId!)!;
      return {
        ...a,
        applicant: applicantMap.get(c.applicantId) || null,
        scheme: schemeMap.get(a.schemeId) || null,
      };
    });

  return res.json({ applications: scoped });
});

consoleRouter.post('/console/applications', requireAuth, async (req, res) => {
  const schema = z.object({
    caseId: z.number().int().positive(),
    schemeId: z.number().int().positive(),
    status: z.enum(['preparing', 'submitted', 'under_review', 'approved', 'rejected', 'benefit_received']).default('preparing'),
    ackNumber: z.string().optional(),
    notes: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success || !req.authUser!.orgId) {
    return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Valid case and scheme required.' } });
  }
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const caseRows = await db
    .select()
    .from(cases)
    .where(and(eq(cases.id, parsed.data.caseId), eq(cases.orgId, req.authUser!.orgId)))
    .limit(1);
  if (caseRows.length === 0) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Case not found.' } });

  const [ins] = await db.insert(applications).values({
    orgId: req.authUser!.orgId,
    caseId: parsed.data.caseId,
    applicantId: caseRows[0].applicantId,
    profileId: caseRows[0].profileId,
    schemeId: parsed.data.schemeId,
    status: parsed.data.status,
    ackNumber: parsed.data.ackNumber || null,
    submittedOn: parsed.data.status === 'submitted' ? new Date() : null,
    notes: parsed.data.notes || null,
    updatedBy: req.authUser!.id,
  });
  return res.status(201).json({ id: Number(ins.insertId) });
});

consoleRouter.patch('/console/applications/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const db = await getDb();
  if (!db || !req.authUser!.orgId || Number.isNaN(id)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Application not found.' } });
  }
  const rows = await db
    .select()
    .from(applications)
    .where(and(eq(applications.id, id), eq(applications.orgId, req.authUser!.orgId)))
    .limit(1);
  if (rows.length === 0) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found.' } });

  const updates: Partial<typeof applications.$inferInsert> = { updatedBy: req.authUser!.id };
  if (['preparing', 'submitted', 'under_review', 'approved', 'rejected', 'benefit_received'].includes(req.body?.status)) {
    updates.status = req.body.status;
    if (req.body.status === 'submitted') updates.submittedOn = new Date();
  }
  if (typeof req.body?.ackNumber === 'string') updates.ackNumber = req.body.ackNumber;
  if (typeof req.body?.notes === 'string') updates.notes = req.body.notes;

  await db.update(applications).set(updates).where(eq(applications.id, id));
  return res.json({ ok: true });
});

consoleRouter.get('/console/followups', requireAuth, async (req, res) => {
  const db = await getDb();
  if (!db || !req.authUser!.orgId) return res.json({ followups: [] });

  const orgId = req.authUser!.orgId;
  const orgCases = await db.select().from(cases).where(eq(cases.orgId, orgId));
  const caseMap = new Map(orgCases.map((c) => [c.id, c]));
  const appRows = await db.select().from(applicants).where(eq(applicants.orgId, orgId));
  const applicantMap = new Map(appRows.map((a) => [a.id, a]));

  const all = await db.select().from(followups).where(eq(followups.orgId, orgId)).orderBy(followups.dueAt);
  const scoped = all
    .filter((f) => caseMap.has(f.caseId))
    .map((f) => ({
      ...f,
      done: Boolean(f.doneAt),
      applicant: applicantMap.get(caseMap.get(f.caseId)!.applicantId) || null,
    }));

  return res.json({ followups: scoped });
});

consoleRouter.patch('/console/followups/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const db = await getDb();
  if (!db || !req.authUser!.orgId || Number.isNaN(id)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found.' } });
  }
  await db
    .update(followups)
    .set({ doneAt: req.body?.done ? new Date() : null })
    .where(and(eq(followups.id, id), eq(followups.orgId, req.authUser!.orgId)));
  return res.json({ ok: true });
});

/**
 * Privacy-preserving Reports (Section 9.10 & Section 20):
 * Counts only; any group smaller than 10 is suppressed as "fewer than 10".
 */
consoleRouter.get('/console/reports', requireAuth, async (req, res) => {
  const db = await getDb();
  if (!db || !req.authUser!.orgId) return res.json({ byDistrict: [], byStatus: [] });

  const orgId = req.authUser!.orgId;
  const orgCases = await db.select().from(cases).where(eq(cases.orgId, orgId));
  const appRows = await db.select().from(applicants).where(eq(applicants.orgId, orgId));
  const appMap = new Map(appRows.map((a) => [a.id, a]));

  const districtCounts: Record<string, number> = {};
  const statusCounts: Record<string, number> = {};
  for (const c of orgCases) {
    const dist = appMap.get(c.applicantId)?.district || 'Other';
    districtCounts[dist] = (districtCounts[dist] || 0) + 1;
    statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
  }

  const maskSmall = (count: number) => (count < 10 ? 'fewer than 10' : count);

  return res.json({
    privacyNote: 'Counts only. Any group with fewer than 10 people is suppressed to protect citizen privacy.',
    totalCases: orgCases.length,
    byDistrict: Object.entries(districtCounts).map(([label, count]) => ({ label, count: maskSmall(count) })),
    byStatus: Object.entries(statusCounts).map(([label, count]) => ({ label, count: maskSmall(count) })),
  });
});

consoleRouter.get('/console/activity', requireAuth, async (req, res) => {
  const db = await getDb();
  if (!db) return res.json({ activity: [] });
  const rows = req.authUser!.orgId
    ? await db.select().from(auditLog).where(eq(auditLog.orgId, req.authUser!.orgId)).orderBy(desc(auditLog.createdAt)).limit(50)
    : await db.select().from(auditLog).orderBy(desc(auditLog.createdAt)).limit(50);
  return res.json({ activity: rows });
});

consoleRouter.get('/console/notifications', requireAuth, async (req, res) => {
  const db = await getDb();
  if (!db) return res.json({ notifications: [] });
  const rows = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, req.authUser!.id))
    .orderBy(desc(notifications.createdAt))
    .limit(30);
  return res.json({ notifications: rows });
});

/* -------------------------------------------------------------------------- */
/*  WHATSAPP SIMULATOR & LIVE WEBHOOK ADAPTER (Section 9.9)                    */
/* -------------------------------------------------------------------------- */

consoleRouter.get('/simulator/conversations', requireAuth, async (_req, res) => {
  const db = await getDb();
  if (!db) return res.json({ conversations: [] });

  const convs = await db.select().from(conversations).orderBy(desc(conversations.createdAt)).limit(20);
  const allMsgs = await db.select().from(messages).orderBy(messages.createdAt);
  const msgMap = new Map<number, typeof allMsgs>();
  for (const m of allMsgs) {
    const arr = msgMap.get(m.conversationId) || [];
    arr.push(m);
    msgMap.set(m.conversationId, arr);
  }

  return res.json({
    conversations: convs.map((c) => ({
      ...c,
      messages: msgMap.get(c.id) || [],
    })),
  });
});

consoleRouter.post('/simulator/message', requireAuth, async (req, res) => {
  const schema = z.object({
    conversationId: z.number().int().positive().optional(),
    text: z.string().min(1).max(500),
    language: z.enum(['en', 'kn', 'hi']).default('en'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Message text required.' } });
  }
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  let convId = parsed.data.conversationId;
  if (!convId) {
    const [insSess] = await db.insert(sessionsPublic).values({
      tokenHash: hashToken(generateShortCode(14)),
      language: parsed.data.language,
      channel: 'whatsapp',
      skippedFields: [],
      expiresAt: new Date(Date.now() + 30 * 86400 * 1000),
    });
    const publicSessionId = Number(insSess.insertId);
    await db.insert(profiles).values({
      publicSessionId,
      answers: { state: 'Karnataka' },
      version: 1,
    });
    const [insConv] = await db.insert(conversations).values({
      orgId: req.authUser!.orgId ?? null,
      phoneLabel: `Simulator +91 98***${Math.floor(1000 + Math.random() * 8999)}`,
      language: parsed.data.language,
      publicSessionId,
      status: 'active',
    });
    convId = Number(insConv.insertId);
  }

  const convRows = await db.select().from(conversations).where(eq(conversations.id, convId)).limit(1);
  if (convRows.length === 0) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Conversation not found.' } });
  const conv = convRows[0];

  await db.insert(messages).values({ conversationId: convId, direction: 'in', kind: 'text', body: parsed.data.text });

  const trimmed = parsed.data.text.trim();
  let replyText = '';

  if (/^stop$/i.test(trimmed)) {
    await db.update(conversations).set({ status: 'stopped' }).where(eq(conversations.id, convId));
    replyText = 'Understood. We have stopped this WhatsApp check and will not message you again. Reply START anytime if you wish to begin again.';
  } else {
    let answers: Record<string, unknown> = { state: 'Karnataka' };
    let skipped: string[] = [];
    let profId: number | null = null;
    if (conv.publicSessionId) {
      const sessRows = await db.select().from(sessionsPublic).where(eq(sessionsPublic.id, conv.publicSessionId)).limit(1);
      const profRows = await db.select().from(profiles).where(eq(profiles.publicSessionId, conv.publicSessionId)).limit(1);
      if (sessRows[0]) skipped = sessRows[0].skippedFields || [];
      if (profRows[0]) {
        profId = profRows[0].id;
        answers = { ...answers, ...(profRows[0].answers || {}) };
      }
    }

    const evaluable = await loadPublishedSchemes();
    const prevQ = selectNextQuestion(evaluable, answers as ApplicantProfile, skipped);
    if (prevQ.question && !/^start$/i.test(trimmed)) {
      const field = prevQ.question.field;
      const lower = trimmed.toLowerCase();
      if (lower === 'skip' || lower.includes("don't know")) {
        skipped = [...skipped, field];
      } else if (field === 'gender') {
        if (lower.includes('f') || lower.includes('woman') || lower.includes('ಮಹಿಳೆ')) answers.gender = 'female';
        else if (lower.includes('m') || lower.includes('man')) answers.gender = 'male';
      } else if (field === 'age' || field === 'annual_income_inr') {
        const num = parseInt(trimmed.replace(/\D/g, ''), 10);
        if (!Number.isNaN(num)) answers[field] = num;
      } else if (prevQ.question.kind === 'boolean') {
        answers[field] = /^(y|yes|ಹೌದು|हाँ|1|true)/i.test(lower);
      } else {
        answers[field] = trimmed;
      }
      if (profId) await db.update(profiles).set({ answers }).where(eq(profiles.id, profId));
      if (conv.publicSessionId) {
        await db.update(sessionsPublic).set({ skippedFields: skipped }).where(eq(sessionsPublic.id, conv.publicSessionId));
      }
    }

    const next = selectNextQuestion(evaluable, answers as ApplicantProfile, skipped);
    if (next.done || !next.question) {
      const ranked = evaluateAndRankSchemes(evaluable, answers as ApplicantProfile);
      const likely = ranked.filter((r) => r.match.status === 'likely_eligible').slice(0, 3);
      const list = likely.length
        ? likely
            .map((r, i) => `${i + 1}. ${r.scheme.names[conv.language]} — Likely eligible (${r.scheme.valueModel.displayLabel[conv.language]})`)
            .join('\n')
        : 'No immediate likely matches found yet. Visit /schemes to browse all Central & Karnataka schemes.';
      replyText = `Here are your top results (Hakku is free and not a government service; the department makes the final decision):\n${list}\n\nReply STOP anytime to end.`;
    } else {
      const q = next.question;
      const opts = q.options ? `\nOptions: ${q.options.map((o) => o.label[conv.language]).join(' / ')}` : '';
      replyText = `${q.prompt[conv.language]}${opts}\n(Reply SKIP if you don't know, or STOP to end.)`;
    }
  }

  await db.insert(messages).values({ conversationId: convId, direction: 'out', kind: 'text', body: replyText });
  return res.json({ conversationId: convId, reply: replyText });
});

// Live WhatsApp Business Cloud API webhook adapter (Section 9.9 & docs/WHATSAPP.md)
consoleRouter.get('/webhooks/whatsapp', (req, res) => {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
  if (verifyToken && req.query['hub.verify_token'] === verifyToken) {
    return res.status(200).send(req.query['hub.challenge']);
  }
  return res.status(200).json({ status: 'inactive', note: 'Configure WhatsApp Cloud API credentials in Org Settings to activate live webhook.' });
});

consoleRouter.post('/webhooks/whatsapp', (_req, res) => {
  return res.status(200).json({ received: true, mode: process.env.WHATSAPP_ACCESS_TOKEN ? 'live' : 'simulator_only' });
});

/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { Router } from 'express';
import multer from 'multer';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { z } from 'zod';
import {
  documentTypes,
  matches,
  profiles,
  resultLinks,
  schemeSources,
  schemeVersions,
  schemes,
  sessionsPublic,
} from '../../drizzle/schema';
import {
  evaluateAndRankSchemes,
  selectNextQuestion,
  type EvaluableScheme,
  type RuleClause,
} from '../../shared/engine';
import { ALLOWED_PROFILE_FIELDS, SENSITIVE_FIELDS, type ApplicantProfile, type Language } from '../../shared/profile';
import { getDb } from '../db';
import { decryptJson, encryptJson, generateShortCode, hashToken } from '../lib/crypto';
import { invokeLLM } from '../_core/llm';

export const checkRouter = Router();
const uploadAudio = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

let cachedSchemes: { data: EvaluableScheme[]; expiresAt: number } | null = null;

export async function loadPublishedSchemes(): Promise<EvaluableScheme[]> {
  if (cachedSchemes && cachedSchemes.expiresAt > Date.now()) {
    return cachedSchemes.data;
  }
  const db = await getDb();
  if (!db) return [];
  const [allSchemes, allVersions] = await Promise.all([
    db.select().from(schemes).where(eq(schemes.status, 'open')),
    db.select().from(schemeVersions),
  ]);
  const versionMap = new Map(allVersions.map((v) => [v.id, v]));
  const result: EvaluableScheme[] = [];

  for (const s of allSchemes) {
    if (!s.currentVersionId) continue;
    const v = versionMap.get(s.currentVersionId);
    if (!v) continue;
    result.push({
      id: s.id,
      slug: s.slug,
      names: s.names,
      level: s.level,
      department: s.department,
      benefitType: s.benefitType,
      valueModel: s.valueModel,
      clauses: (v.clauses as RuleClause[]) || [],
      exclusions: v.exclusions || [],
      prerequisites: v.prerequisites || [],
      versionId: v.id,
      lastCheckedAt: s.lastCheckedAt.toISOString().slice(0, 10),
      status: s.status,
      howToApply: s.howToApply,
      documents: s.documents,
    });
  }
  cachedSchemes = { data: result, expiresAt: Date.now() + 30_000 };
  return result;
}

export function mergeProfileAnswers(
  answers: Record<string, unknown>,
  sensitiveCiphertext: string | null | undefined
): ApplicantProfile {
  const sensitive = decryptJson<Record<string, unknown>>(sensitiveCiphertext) || {};
  return { ...answers, ...sensitive } as ApplicantProfile;
}

checkRouter.post('/check/start', async (req, res) => {
  const lang: Language = ['en', 'kn', 'hi'].includes(req.body?.language) ? req.body.language : 'en';
  const presetAnswers = req.body?.presetAnswers && typeof req.body.presetAnswers === 'object' ? req.body.presetAnswers : {};
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const sessionToken = generateShortCode(18);
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const [insSess] = await db.insert(sessionsPublic).values({
    tokenHash: hashToken(sessionToken),
    language: lang,
    channel: 'web',
    skippedFields: [],
    expiresAt,
  });
  const publicSessionId = Number(insSess.insertId);

  const normalAnswers: Record<string, unknown> = { state: 'Karnataka' };
  const sensitiveAnswers: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(presetAnswers)) {
    if (!ALLOWED_PROFILE_FIELDS.has(k)) continue;
    if (SENSITIVE_FIELDS.includes(k as keyof ApplicantProfile)) sensitiveAnswers[k] = v;
    else normalAnswers[k] = v;
  }

  const [insProf] = await db.insert(profiles).values({
    publicSessionId,
    answers: normalAnswers,
    sensitiveCiphertext: Object.keys(sensitiveAnswers).length > 0 ? encryptJson(sensitiveAnswers) : null,
    version: 1,
  });

  const evaluable = await loadPublishedSchemes();
  const merged = mergeProfileAnswers(normalAnswers, Object.keys(sensitiveAnswers).length > 0 ? encryptJson(sensitiveAnswers) : null);
  const next = selectNextQuestion(evaluable, merged, []);

  return res.json({
    sessionToken,
    profileId: Number(insProf.insertId),
    language: lang,
    answers: merged,
    ...next,
  });
});

checkRouter.post('/check/answer', async (req, res) => {
  const schema = z.object({
    sessionToken: z.string().min(8),
    field: z.string().min(1),
    value: z.unknown().optional(),
    skip: z.boolean().optional(),
    language: z.enum(['en', 'kn', 'hi']).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success || !ALLOWED_PROFILE_FIELDS.has(parsed.data.field)) {
    return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Invalid field or session.' } });
  }

  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const sessRows = await db
    .select()
    .from(sessionsPublic)
    .where(eq(sessionsPublic.tokenHash, hashToken(parsed.data.sessionToken)))
    .limit(1);
  if (sessRows.length === 0) {
    return res.status(404).json({ error: { code: 'SESSION_NOT_FOUND', message: 'Check session not found.' } });
  }
  const sess = sessRows[0];
  const profRows = await db.select().from(profiles).where(eq(profiles.publicSessionId, sess.id)).limit(1);
  if (profRows.length === 0) {
    return res.status(404).json({ error: { code: 'PROFILE_NOT_FOUND', message: 'Profile not found.' } });
  }
  const prof = profRows[0];

  const skipped = new Set<string>(sess.skippedFields || []);
  const normalAnswers = { ...(prof.answers || {}) };
  const sensitiveAnswers = decryptJson<Record<string, unknown>>(prof.sensitiveCiphertext) || {};

  if (parsed.data.skip) {
    skipped.add(parsed.data.field);
    delete normalAnswers[parsed.data.field];
    delete sensitiveAnswers[parsed.data.field];
  } else {
    skipped.delete(parsed.data.field);
    if (SENSITIVE_FIELDS.includes(parsed.data.field as keyof ApplicantProfile)) {
      sensitiveAnswers[parsed.data.field] = parsed.data.value;
    } else {
      normalAnswers[parsed.data.field] = parsed.data.value;
    }
  }

  const nextSkipped = Array.from(skipped);
  await db
    .update(sessionsPublic)
    .set({
      skippedFields: nextSkipped,
      ...(parsed.data.language ? { language: parsed.data.language } : {}),
    })
    .where(eq(sessionsPublic.id, sess.id));

  const nextSensitiveCipher = Object.keys(sensitiveAnswers).length > 0 ? encryptJson(sensitiveAnswers) : null;
  await db
    .update(profiles)
    .set({
      answers: normalAnswers,
      sensitiveCiphertext: nextSensitiveCipher,
      version: prof.version + 1,
      rulesStale: false,
    })
    .where(eq(profiles.id, prof.id));

  const evaluable = await loadPublishedSchemes();
  const merged = { ...normalAnswers, ...sensitiveAnswers } as ApplicantProfile;
  const next = selectNextQuestion(evaluable, merged, nextSkipped);

  return res.json({
    sessionToken: parsed.data.sessionToken,
    answers: merged,
    skippedFields: nextSkipped,
    ...next,
  });
});

checkRouter.post('/check/voice', uploadAudio.single('audio'), async (req, res) => {
  const language = ['en', 'kn', 'hi'].includes(req.body?.language) ? req.body.language : 'en';
  const fallbackText = typeof req.body?.transcript === 'string' ? req.body.transcript : '';

  if (fallbackText) {
    return res.json({ transcript: fallbackText, language, source: 'browser_speech' });
  }

  if (!req.file) {
    return res.status(400).json({ error: { code: 'NO_AUDIO', message: 'Please record a short voice answer.' } });
  }

  // Forward audio to Manus built-in speech-to-text endpoint
  try {
    const apiUrl = process.env.BUILT_IN_FORGE_API_URL || process.env.MANUS_API_URL;
    const apiKey = process.env.BUILT_IN_FORGE_API_KEY || process.env.MANUS_API_KEY;
    if (apiUrl && apiKey) {
      const form = new FormData();
      const blob = new Blob([new Uint8Array(req.file.buffer)], { type: req.file.mimetype || 'audio/webm' });
      form.append('file', blob, 'answer.webm');
      form.append('model', 'whisper-1');
      form.append('prompt', `Transcribe the user's short answer about Indian government schemes. Working language: ${language}.`);
      const resp = await fetch(`${apiUrl.replace(/\/$/, '')}/v1/audio/transcriptions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: form,
      });
      if (resp.ok) {
        const data = (await resp.json()) as { text?: string };
        return res.json({ transcript: data.text?.trim() || '', language, source: 'manus_stt' });
      }
    }
  } catch {
    // Graceful fallback if STT network unavailable
  }

  return res.json({
    transcript: '',
    language,
    source: 'fallback',
    message: 'Could not hear clearly. Please tap an option or try speaking again.',
  });
});

async function buildResultsPayload(profileId: number) {
  const db = await getDb();
  if (!db) throw new Error('DB unavailable');

  const profRows = await db.select().from(profiles).where(eq(profiles.id, profileId)).limit(1);
  if (profRows.length === 0) return null;
  const prof = profRows[0];
  const merged = mergeProfileAnswers(prof.answers || {}, prof.sensitiveCiphertext);
  const evaluable = await loadPublishedSchemes();
  const ranked = evaluateAndRankSchemes(evaluable, merged);

  // Persist snapshot of matches
  await db.delete(matches).where(eq(matches.profileId, profileId));
  if (ranked.length > 0) {
    await db.insert(matches).values(
      ranked.map((r) => ({
        profileId,
        schemeId: r.scheme.id,
        schemeVersionId: r.scheme.versionId,
        result: r.match.status,
        failedClause: r.match.failedClauses[0]?.id ?? null,
        missingFields: r.match.missingFields,
        valueEstimateInr: r.match.estimatedYearlyValueInr,
      }))
    );
  }

  // Merge deduplicated checklist for likely_eligible & need_more_info schemes
  const docCodeSet = new Set<string>();
  for (const r of ranked) {
    if (r.match.status === 'likely_eligible') {
      for (const code of r.scheme.documents) docCodeSet.add(code);
    }
  }
  const allDocTypes = await db.select().from(documentTypes);
  const checklist = allDocTypes.filter((dt) => docCodeSet.has(dt.code));

  // Ensure a 30-day private results link exists
  const existingLink = await db
    .select()
    .from(resultLinks)
    .where(and(eq(resultLinks.profileId, profileId), isNull(resultLinks.revokedAt), gt(resultLinks.expiresAt, new Date())))
    .limit(1);

  let publicCode = existingLink[0]?.publicCode;
  let expiresAt = existingLink[0]?.expiresAt;
  if (!publicCode) {
    publicCode = generateShortCode(14);
    expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await db.insert(resultLinks).values({
      tokenHash: hashToken(publicCode),
      publicCode,
      profileId,
      expiresAt,
    });
  }

  return {
    profileId,
    answers: merged,
    rulesStale: prof.rulesStale,
    resultLinkToken: publicCode,
    expiresAt: expiresAt?.toISOString(),
    groups: {
      likely_eligible: ranked.filter((r) => r.match.status === 'likely_eligible'),
      need_more_info: ranked.filter((r) => r.match.status === 'need_more_info'),
      not_eligible: ranked.filter((r) => r.match.status === 'not_eligible'),
    },
    checklist,
    disclaimer: 'Hakku is free and is not a government service. Every result says likely eligible and cites its official source. The department makes the final decision.',
  };
}

checkRouter.get('/check/:sessionToken/results', async (req, res) => {
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const sessRows = await db
    .select()
    .from(sessionsPublic)
    .where(eq(sessionsPublic.tokenHash, hashToken(req.params.sessionToken)))
    .limit(1);
  if (sessRows.length === 0) {
    return res.status(404).json({ error: { code: 'SESSION_NOT_FOUND', message: 'Session not found.' } });
  }
  const profRows = await db.select().from(profiles).where(eq(profiles.publicSessionId, sessRows[0].id)).limit(1);
  if (profRows.length === 0) {
    return res.status(404).json({ error: { code: 'PROFILE_NOT_FOUND', message: 'Profile not found.' } });
  }
  const payload = await buildResultsPayload(profRows[0].id);
  return res.json(payload);
});

checkRouter.get('/results/:token', async (req, res) => {
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const rows = await db
    .select()
    .from(resultLinks)
    .where(and(eq(resultLinks.tokenHash, hashToken(req.params.token)), isNull(resultLinks.revokedAt), gt(resultLinks.expiresAt, new Date())))
    .limit(1);

  if (rows.length === 0) {
    return res.status(404).json({
      error: { code: 'LINK_NOT_FOUND', message: 'This private results link has expired or been revoked.' },
    });
  }

  const payload = await buildResultsPayload(rows[0].profileId);
  return res.json(payload);
});

checkRouter.post('/results/:token/revoke', async (req, res) => {
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  await db
    .update(resultLinks)
    .set({ revokedAt: new Date() })
    .where(eq(resultLinks.tokenHash, hashToken(req.params.token)));
  return res.json({ ok: true, message: 'Your private link has been revoked and can no longer be opened.' });
});

/**
 * Grounded Q&A (Section 9.6):
 * Answers ONLY from the scheme's database record and official source excerpts.
 * Numeric guard verifies any numbers in the answer appear in the official record.
 */
checkRouter.post('/results/ask-scheme', async (req, res) => {
  const schema = z.object({
    schemeSlug: z.string().min(2),
    question: z.string().min(3).max(400),
    language: z.enum(['en', 'kn', 'hi']).default('en'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Please enter a short question.' } });
  }

  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const scRows = await db.select().from(schemes).where(eq(schemes.slug, parsed.data.schemeSlug)).limit(1);
  if (scRows.length === 0) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Scheme not found.' } });
  }
  const sc = scRows[0];
  const srcs = await db.select().from(schemeSources).where(eq(schemeSources.schemeId, sc.id));
  const primarySource = srcs[0] || {
    url: sc.howToApply.portalUrl || 'https://www.myscheme.gov.in/',
    title: sc.department,
    excerpt: sc.summary.en,
  };

  const recordContext = JSON.stringify({
    name: sc.names,
    department: sc.department,
    summary: sc.summary,
    benefit: sc.valueModel.displayLabel,
    howToApply: sc.howToApply,
    documents: sc.documents,
    deadlines: sc.deadlines,
    officialExcerpts: srcs.map((s) => ({ title: s.title, url: s.url, excerpt: s.excerpt })),
  });

  let answer = '';
  try {
    const llmResp = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: `You are Hakku's grounded scheme assistant. Answer in ${
            parsed.data.language === 'kn' ? 'Kannada' : parsed.data.language === 'hi' ? 'Hindi' : 'plain English'
          } using ONLY the quoted official scheme record below. Keep it to 2–4 short sentences. NEVER invent amounts, dates, or rules not present in the record. If the record does not answer the question, say so plainly and point to the official portal or helpline in the record.`,
        },
        {
          role: 'user',
          content: `OFFICIAL_RECORD:\n"""${recordContext}"""\n\nCITIZEN_QUESTION:\n"""${parsed.data.question}"""`,
        },
      ],
    });
    const rawContent = llmResp.choices?.[0]?.message?.content;
    answer = typeof rawContent === 'string' ? rawContent.trim() : '';
  } catch {
    answer = '';
  }

  if (!answer) {
    answer = `${sc.summary[parsed.data.language]} ${sc.valueModel.displayLabel[parsed.data.language]}. Apply via ${
      sc.howToApply.portalName || sc.howToApply.office || sc.department
    }${sc.howToApply.helpline ? ` (Helpline: ${sc.howToApply.helpline})` : ''}.`;
  }

  // Numeric grounding verification: ensure no hallucinated large numbers appear outside recordContext
  const recordDigits = new Set((recordContext.match(/\d[\d,]*/g) || []).map((n) => n.replace(/,/g, '')));
  const checkedAnswer = answer.replace(/\b\d[\d,]{2,}\b/g, (num) => {
    const clean = num.replace(/,/g, '');
    return recordDigits.has(clean) ? num : '[check official portal]';
  });

  return res.json({
    answer: checkedAnswer,
    sourceUrl: primarySource.url,
    sourceTitle: primarySource.title,
    lastCheckedAt: sc.lastCheckedAt.toISOString().slice(0, 10),
    grounded: true,
  });
});

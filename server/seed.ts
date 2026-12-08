/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import 'dotenv/config';
import { faker } from '@faker-js/faker';
import { eq } from 'drizzle-orm';
import {
  apiKeys,
  applicants,
  applications,
  auditLog,
  cases,
  consents,
  conversations,
  documentTypes,
  followups,
  jobRuns,
  matches,
  memberships,
  messages,
  notifications,
  orgs,
  partnerRequests,
  profiles,
  resultLinks,
  schemeSources,
  schemeTests,
  schemeVersions,
  schemes,
  sessionsPublic,
  statements,
  usageEvents,
  users,
  verifiedApplications,
} from '../drizzle/schema';
import { KARNATAKA_DISTRICTS } from '../shared/profile';
import { evaluateAndRankSchemes, type EvaluableScheme } from '../shared/engine';
import { CREDIT } from '../shared/credits';
import { getDb } from './db';
import { hashPassword } from './lib/auth';
import { encryptJson, generateShortCode, hashToken } from './lib/crypto';
import { DOCUMENT_TYPES_SEED } from './data/document-types';
import { CURATED_SCHEMES } from './data/schemes-catalogue';

export async function runSeed(options: { resetDemo?: boolean } = {}) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  faker.seed(26);
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  if (options.resetDemo) {
    // Delete demo transactional data cleanly before re-seeding
    for (const tbl of [
      messages,
      conversations,
      followups,
      verifiedApplications,
      applications,
      cases,
      partnerRequests,
      consents,
      matches,
      resultLinks,
      profiles,
      applicants,
      sessionsPublic,
      usageEvents,
      statements,
      apiKeys,
      notifications,
      auditLog,
      jobRuns,
    ]) {
      await db.delete(tbl);
    }
  }

  // 1. Seed document types (idempotent)
  for (const dt of DOCUMENT_TYPES_SEED) {
    const existing = await db.select().from(documentTypes).where(eq(documentTypes.code, dt.code)).limit(1);
    if (existing.length === 0) {
      await db.insert(documentTypes).values(dt);
    }
  }

  // 2. Seed organisations
  const orgDefs = [
    {
      slug: 'kalpavriksha-seva-trust',
      name: 'Kalpavriksha Seva Trust (demo)',
      kind: 'ngo' as const,
      district: 'Hassan',
      plan: 'ngo_standard',
      isDemo: true,
      consentTexts: {
        en: 'I agree to let Kalpavriksha Seva Trust view my eligibility answers and scheme matches to help me prepare my application. I can revoke this anytime.',
        kn: 'ನನ್ನ ಅರ್ಜಿ ಸಿದ್ಧಪಡಿಸಲು ಸಹಾಯ ಮಾಡಲು ಕಲ್ಪವೃಕ್ಷ ಸೇವಾ ಟ್ರಸ್ಟ್ ನನ್ನ ಅರ್ಹತಾ ಉತ್ತರಗಳು ಮತ್ತು ಯೋಜನೆಗಳನ್ನು ನೋಡಲು ನಾನು ಒಪ್ಪುತ್ತೇನೆ.',
        hi: 'मैं कल्पवृक्ष सेवा ट्रस्ट को अपने आवेदन की तैयारी में मदद के लिए मेरे पात्रता उत्तर और योजनाएँ देखने की सहमति देता/देती हूँ।',
      },
    },
    {
      slug: 'malnad-grameena-bank',
      name: 'Malnad Grameena Bank (demo)',
      kind: 'bank' as const,
      district: 'Hassan',
      plan: 'partner_api',
      isDemo: true,
      consentTexts: {
        en: 'I allow Malnad Grameena Bank to check my scheme eligibility results for loan/subsidy assistance. Sensitive details are excluded unless I tick them.',
        kn: 'ಸಾಲ/ಸಬ್ಸಿಡಿ ನೆರವಿಗಾಗಿ ನನ್ನ ಯೋಜನಾ ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಲು ಮಲ್ನಾಡ್ ಗ್ರಾಮೀಣ ಬ್ಯಾಂಕ್‌ಗೆ ಅನುಮತಿ ನೀಡುತ್ತೇನೆ.',
        hi: 'मैं मालनाड ग्रामीण बैंक को ऋण/सब्सिडी सहायता हेतु अपने योजना पात्रता परिणाम देखने की अनुमति देता/देती हूँ।',
      },
    },
    {
      slug: 'udupi-youth-foundation',
      name: 'Udupi Youth Foundation (demo)',
      kind: 'ngo' as const,
      district: 'Udupi',
      plan: 'ngo_standard',
      isDemo: true,
      consentTexts: {
        en: 'I allow Udupi Youth Foundation to assist me with scholarship and livelihood scheme applications.',
        kn: 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಜೀವನೋಪಾಯ ಯೋಜನೆಗಳಿಗೆ ಸಹಾಯ ಮಾಡಲು ಉಡುಪಿ ಯೂತ್ ಫೌಂಡೇಶನ್‌ಗೆ ಅನುಮತಿ ನೀಡುತ್ತೇನೆ.',
        hi: 'मैं उडुपी यूथ फाउंडेशन को छात्रवृत्ति और आजीविका योजनाओं में सहायता की अनुमति देता/देती हूँ।',
      },
    },
  ];

  const orgMap = new Map<string, number>();
  for (const od of orgDefs) {
    const found = await db.select().from(orgs).where(eq(orgs.slug, od.slug)).limit(1);
    if (found.length > 0) {
      orgMap.set(od.slug, found[0].id);
    } else {
      const [ins] = await db.insert(orgs).values(od);
      orgMap.set(od.slug, Number(ins.insertId));
    }
  }

  const kalpaOrgId = orgMap.get('kalpavriksha-seva-trust')!;
  const malnadOrgId = orgMap.get('malnad-grameena-bank')!;
  const udupiOrgId = orgMap.get('udupi-youth-foundation')!;

  // 3. Seed 7 demo accounts + 5 additional Kalpavriksha field agents (password: Demo@12345)
  const demoPasswordHash = await hashPassword('Demo@12345');

  const userDefs = [
    { email: 'admin@hakku.demo', name: 'Meera Kulkarni', platformRole: 'admin' as const, orgId: null, orgRole: null },
    { email: 'editor@hakku.demo', name: 'Raghavendra Rao', platformRole: 'content_editor' as const, orgId: null, orgRole: null },
    { email: 'reviewer@hakku.demo', name: 'Dr. Kavitha Hegde', platformRole: 'content_reviewer' as const, orgId: null, orgRole: null },
    { email: 'admin@kalpavriksha.demo', name: 'Lakshmi Narayanan', platformRole: 'none' as const, orgId: kalpaOrgId, orgRole: 'org_admin' as const },
    { email: 'agent@kalpavriksha.demo', name: 'Shwetha Gowda', platformRole: 'none' as const, orgId: kalpaOrgId, orgRole: 'field_agent' as const },
    { email: 'analyst@malnadbank.demo', name: 'Prashanth Shetty', platformRole: 'none' as const, orgId: malnadOrgId, orgRole: 'partner_analyst' as const },
    { email: 'admin@udupiyouth.demo', name: 'Nithin Pai', platformRole: 'none' as const, orgId: udupiOrgId, orgRole: 'org_admin' as const },
    // Extra field agents for Kalpavriksha (total 6 agents)
    { email: 'agent2@kalpavriksha.demo', name: 'Manjunath K.', platformRole: 'none' as const, orgId: kalpaOrgId, orgRole: 'field_agent' as const },
    { email: 'agent3@kalpavriksha.demo', name: 'Deepa H. S.', platformRole: 'none' as const, orgId: kalpaOrgId, orgRole: 'field_agent' as const },
    { email: 'agent4@kalpavriksha.demo', name: 'Basavaraj Patil', platformRole: 'none' as const, orgId: kalpaOrgId, orgRole: 'field_agent' as const },
    { email: 'agent5@kalpavriksha.demo', name: 'Roopa Nayak', platformRole: 'none' as const, orgId: kalpaOrgId, orgRole: 'field_agent' as const },
    { email: 'agent6@kalpavriksha.demo', name: 'Harish Kumar', platformRole: 'none' as const, orgId: kalpaOrgId, orgRole: 'field_agent' as const },
  ];

  const userMap = new Map<string, number>();
  for (const ud of userDefs) {
    const found = await db.select().from(users).where(eq(users.email, ud.email)).limit(1);
    let uid: number;
    if (found.length > 0) {
      uid = found[0].id;
    } else {
      const [ins] = await db.insert(users).values({
        email: ud.email,
        name: ud.name,
        passwordHash: demoPasswordHash,
        platformRole: ud.platformRole,
      });
      uid = Number(ins.insertId);
    }
    userMap.set(ud.email, uid);

    if (ud.orgId && ud.orgRole) {
      const mem = await db.select().from(memberships).where(eq(memberships.userId, uid)).limit(1);
      if (mem.length === 0) {
        await db.insert(memberships).values({
          userId: uid,
          orgId: ud.orgId,
          role: ud.orgRole,
        });
      }
    }
  }

  const editorId = userMap.get('editor@hakku.demo')!;
  const reviewerId = userMap.get('reviewer@hakku.demo')!;
  const kalpaAdminId = userMap.get('admin@kalpavriksha.demo')!;
  const kalpaAgentIds = [
    userMap.get('agent@kalpavriksha.demo')!,
    userMap.get('agent2@kalpavriksha.demo')!,
    userMap.get('agent3@kalpavriksha.demo')!,
    userMap.get('agent4@kalpavriksha.demo')!,
    userMap.get('agent5@kalpavriksha.demo')!,
    userMap.get('agent6@kalpavriksha.demo')!,
  ];
  const udupiAdminId = userMap.get('admin@udupiyouth.demo')!;

  // 4. Seed curated official schemes with published reviewer-approved versions
  const evaluableSchemes: EvaluableScheme[] = [];
  for (const sc of CURATED_SCHEMES) {
    const existing = await db.select().from(schemes).where(eq(schemes.slug, sc.slug)).limit(1);
    let schemeId: number;
    let versionId: number;

    if (existing.length > 0 && existing[0].currentVersionId) {
      schemeId = existing[0].id;
      versionId = existing[0].currentVersionId;
    } else {
      const [insScheme] = await db.insert(schemes).values({
        slug: sc.slug,
        names: sc.names,
        summary: sc.summary,
        level: sc.level,
        department: sc.department,
        benefitType: sc.benefitType,
        valueModel: sc.valueModel,
        howToApply: sc.howToApply,
        documents: sc.documents,
        deadlines: sc.deadlines,
        status: sc.status,
        lastCheckedAt: new Date(sc.lastCheckedAt),
      });
      schemeId = Number(insScheme.insertId);

      const combinedLogic = { and: sc.clauses.map((c) => c.logic) };
      const [insVer] = await db.insert(schemeVersions).values({
        schemeId,
        version: 1,
        rule: combinedLogic,
        clauses: sc.clauses,
        exclusions: sc.exclusions,
        prerequisites: sc.prerequisites,
        editorId,
        reviewerId,
        status: 'published',
        changeNote: 'Initial curation verified against official government portal.',
        publishedAt: daysAgo(12),
      });
      versionId = Number(insVer.insertId);

      await db
        .update(schemes)
        .set({ currentVersionId: versionId })
        .where(eq(schemes.id, schemeId));

      for (const src of sc.sources) {
        await db.insert(schemeSources).values({
          schemeId,
          url: src.url,
          title: src.title,
          kind: src.kind,
          checkedAt: new Date(src.checkedAt),
          excerpt: src.excerpt,
        });
      }

      for (const t of sc.tests) {
        await db.insert(schemeTests).values({
          schemeId,
          label: t.label,
          profile: t.profile,
          expectedResult: t.expectedResult,
        });
      }
    }

    evaluableSchemes.push({
      id: schemeId,
      slug: sc.slug,
      names: sc.names,
      level: sc.level,
      department: sc.department,
      benefitType: sc.benefitType,
      valueModel: sc.valueModel,
      clauses: sc.clauses,
      exclusions: sc.exclusions,
      prerequisites: sc.prerequisites,
      versionId,
      lastCheckedAt: sc.lastCheckedAt,
      status: sc.status,
      howToApply: sc.howToApply,
      documents: sc.documents,
    });
  }

  // Check if cases already seeded (idempotent)
  const existingCases = await db.select().from(cases).limit(1);
  if (existingCases.length > 0 && !options.resetDemo) {
    console.log('[Seed] Existing demo cases found; skipping transactional seed.');
    return;
  }

  // 5. Seed Kalpavriksha Seva Trust cases (36 rich demo cases across 6 agents, representing caseload)
  const samplePersonas = [
    {
      name: 'Savitha Devi (Arsikere)',
      district: 'Hassan',
      lang: 'kn' as const,
      answers: {
        state: 'Karnataka',
        district: 'Hassan',
        area_type: 'urban',
        age: 34,
        gender: 'female',
        annual_income_inr: 100000,
        occupation: 'tailor_artisan',
        ration_card_type: 'BPL_PHH',
        is_income_tax_payer: false,
        has_bank_account: true,
        has_pucca_house: true,
        owns_agricultural_land: false,
      },
    },
    {
      name: 'Ramaiah Gowda (Belur)',
      district: 'Hassan',
      lang: 'kn' as const,
      answers: {
        state: 'Karnataka',
        district: 'Hassan',
        area_type: 'rural',
        age: 65,
        gender: 'male',
        annual_income_inr: 30000,
        occupation: 'farmer',
        ration_card_type: 'AAY',
        is_income_tax_payer: false,
        has_bank_account: true,
        has_pucca_house: false,
        owns_agricultural_land: true,
      },
    },
    {
      name: 'Farhana Begum (Channarayapatna)',
      district: 'Hassan',
      lang: 'hi' as const,
      answers: {
        state: 'Karnataka',
        district: 'Hassan',
        area_type: 'urban',
        age: 29,
        gender: 'female',
        annual_income_inr: 100000,
        occupation: 'street_vendor',
        ration_card_type: 'BPL_PHH',
        is_income_tax_payer: false,
        has_bank_account: true,
        has_girl_child_under_10: true,
      },
    },
  ];

  const appStatuses = ['preparing', 'submitted', 'under_review', 'approved', 'rejected', 'benefit_received'] as const;
  const caseStatuses = ['open', 'in_progress', 'submitted', 'closed'] as const;
  const occupations = ['farmer', 'tailor_artisan', 'street_vendor', 'micro_business', 'student', 'homemaker', 'retired'] as const;
  const rationTypes = ['AAY', 'BPL_PHH', 'APL', 'none'] as const;

  let firstCaseProfileId = 0;

  for (let i = 0; i < 36; i++) {
    const preset = i < samplePersonas.length ? samplePersonas[i] : null;
    const agentId = kalpaAgentIds[i % kalpaAgentIds.length];
    const district = preset ? preset.district : i % 3 === 0 ? 'Hassan' : KARNATAKA_DISTRICTS[i % KARNATAKA_DISTRICTS.length];
    const lang = preset ? preset.lang : (['kn', 'en', 'hi'] as const)[i % 3];
    const name = preset ? preset.name : `${faker.person.firstName()} ${faker.person.lastName()}`;

    const answers = preset
      ? preset.answers
      : {
          state: 'Karnataka',
          district,
          area_type: i % 2 === 0 ? 'rural' : 'urban',
          age: [22, 34, 48, 65][i % 4],
          gender: i % 2 === 0 ? 'female' : 'male',
          annual_income_inr: [30000, 100000, 220000][i % 3],
          occupation: occupations[i % occupations.length],
          ration_card_type: rationTypes[i % rationTypes.length],
          is_income_tax_payer: false,
          has_bank_account: true,
          owns_agricultural_land: i % 3 === 0,
          has_pucca_house: i % 4 !== 0,
        };

    const sensitive = {
      social_category: (['OBC', 'SC', 'General', 'ST'] as const)[i % 4],
      has_disability: i % 11 === 0 ? 'yes_40_plus' : 'no',
    };

    const [insApp] = await db.insert(applicants).values({
      orgId: kalpaOrgId,
      displayName: name,
      phoneCiphertext: encryptJson({ phone: `+91 98450 ${String(10000 + i).slice(-5)}` }),
      district,
      language: lang,
    });
    const applicantId = Number(insApp.insertId);

    const [insProf] = await db.insert(profiles).values({
      applicantId,
      answers,
      sensitiveCiphertext: encryptJson(sensitive),
      version: 1,
    });
    const profileId = Number(insProf.insertId);
    if (i === 0) firstCaseProfileId = profileId;

    // Evaluate matches
    const ranked = evaluateAndRankSchemes(evaluableSchemes, { ...answers, ...sensitive } as never);
    const likely = ranked.filter((r) => r.match.status === 'likely_eligible');
    for (const r of ranked.slice(0, 6)) {
      await db.insert(matches).values({
        profileId,
        schemeId: r.scheme.id,
        schemeVersionId: r.scheme.versionId,
        result: r.match.status,
        failedClause: r.match.failedClauses[0]?.id ?? null,
        missingFields: r.match.missingFields,
        valueEstimateInr: r.match.estimatedYearlyValueInr,
      });
    }

    const [insCase] = await db.insert(cases).values({
      orgId: kalpaOrgId,
      applicantId,
      profileId,
      agentId,
      status: caseStatuses[i % caseStatuses.length],
      notes: i === 0 ? 'Visited tailoring shop in Arsikere. Ration card and passbook verified; preparing Udyogini & PM Vishwakarma.' : `Assisted check completed in ${district}.`,
      createdAt: daysAgo(45 - i),
    });
    const caseId = Number(insCase.insertId);

    // Record granted consent for assisted case
    const cToken = generateShortCode(12);
    await db.insert(consents).values({
      orgId: kalpaOrgId,
      applicantId,
      profileId,
      tokenHash: hashToken(cToken),
      publicToken: cToken,
      purpose: 'NGO assisted eligibility check & application preparation',
      scope: { fields: ['district', 'age', 'occupation', 'ration_card_type'], includeResults: true, includeSensitive: false },
      status: 'granted',
      channel: 'assisted',
      evidence: `Signed in presence of agent #${agentId}`,
      grantedAt: daysAgo(45 - i),
      expiresAt: daysFromNow(30),
    });

    // Applications for top likely scheme
    const topScheme = likely[0]?.scheme ?? evaluableSchemes[0];
    const appStatus = appStatuses[i % appStatuses.length];
    const [insApplication] = await db.insert(applications).values({
      orgId: kalpaOrgId,
      applicantId,
      profileId,
      caseId,
      schemeId: topScheme.id,
      mode: i % 2 === 0 ? 'portal' : 'office',
      submittedOn: appStatus !== 'preparing' ? daysAgo(20 - (i % 15)) : null,
      ackNumber: appStatus !== 'preparing' ? `KA-${2026}-${104200 + i}` : null,
      status: appStatus,
      benefitReceivedInr: appStatus === 'benefit_received' ? (topScheme.valueModel.statedAmountInr ?? 6000) : null,
      notes: 'Tracked via Hakku console (submitted by family on official portal).',
      updatedBy: agentId,
    });
    const applicationId = Number(insApplication.insertId);

    if (i < 16) {
      await db.insert(followups).values({
        orgId: kalpaOrgId,
        caseId,
        applicationId,
        assigneeId: agentId,
        title: i % 3 === 0 ? 'Collect Tahsildar income certificate' : 'Check official portal status with family',
        dueAt: i % 4 === 0 ? daysAgo(2) : daysFromNow((i % 7) + 1),
        doneAt: i % 5 === 0 ? daysAgo(1) : null,
      });
    }
  }

  // 6. Seed Udupi Youth Foundation isolated cases (6 cases)
  for (let i = 0; i < 6; i++) {
    const [insApp] = await db.insert(applicants).values({
      orgId: udupiOrgId,
      displayName: `Udupi Student ${i + 1}`,
      district: 'Udupi',
      language: 'kn',
    });
    const [insProf] = await db.insert(profiles).values({
      applicantId: Number(insApp.insertId),
      answers: { state: 'Karnataka', district: 'Udupi', area_type: 'urban', age: 20, occupation: 'student', annual_income_inr: 100000 },
      version: 1,
    });
    await db.insert(cases).values({
      orgId: udupiOrgId,
      applicantId: Number(insApp.insertId),
      profileId: Number(insProf.insertId),
      agentId: udupiAdminId,
      status: 'open',
      notes: 'SSP Post-Matric scholarship support (Udupi Youth Foundation).',
    });
  }

  // 7. Seed Malnad Grameena Bank partner consents (pending, granted, declined, revoked) & API key & usage statement
  const partnerStates = ['pending', 'granted', 'declined', 'revoked'] as const;
  for (let i = 0; i < partnerStates.length; i++) {
    const st = partnerStates[i];
    const token = st === 'pending' ? 'demo-consent-malnad-pending' : generateShortCode(12);
    const [insC] = await db.insert(consents).values({
      orgId: malnadOrgId,
      profileId: firstCaseProfileId || 1,
      tokenHash: hashToken(token),
      publicToken: token,
      purpose: 'Check eligibility for Udyogini / Mudra subsidy loan',
      scope: { fields: ['district', 'age', 'occupation', 'annual_income_inr'], includeResults: true, includeSensitive: false },
      status: st,
      channel: 'web',
      grantedAt: st === 'granted' || st === 'revoked' ? daysAgo(5) : null,
      revokedAt: st === 'revoked' ? daysAgo(1) : null,
      expiresAt: daysFromNow(30),
    });
    await db.insert(partnerRequests).values({
      orgId: malnadOrgId,
      consentId: Number(insC.insertId),
      applicantRef: `MGB-CUST-${202601 + i}`,
      status: st === 'granted' ? 'ready' : st === 'pending' ? 'pending_consent' : st,
    });
  }

  await db.insert(apiKeys).values({
    orgId: malnadOrgId,
    name: 'Malnad Branch Eligibility Integration (Demo)',
    prefix: 'hk_live_mgb_',
    keyHash: hashToken('hk_live_mgb_demo_key_2026'),
    scopes: ['consent:create', 'results:read', 'applications:verify'],
    createdBy: userMap.get('analyst@malnadbank.demo')!,
  });

  await db.insert(statements).values({
    orgId: malnadOrgId,
    period: '2026-11',
    verifiedCount: 18,
    label: 'Usage statement: no payment collected',
  });

  // 8. Seed public self-service checks + a demo results link + WhatsApp simulator conversations
  for (let i = 0; i < 40; i++) {
    const sToken = generateShortCode(16);
    const lang = (['kn', 'en', 'hi'] as const)[i % 3];
    const [insSess] = await db.insert(sessionsPublic).values({
      tokenHash: hashToken(sToken),
      language: lang,
      channel: i % 3 === 0 ? 'whatsapp' : 'web',
      skippedFields: [],
      expiresAt: daysFromNow(30),
      createdAt: daysAgo(i % 55),
    });
    const [insProf] = await db.insert(profiles).values({
      publicSessionId: Number(insSess.insertId),
      answers: {
        state: 'Karnataka',
        district: KARNATAKA_DISTRICTS[i % KARNATAKA_DISTRICTS.length],
        area_type: i % 2 === 0 ? 'rural' : 'urban',
        age: [22, 34, 48, 65][i % 4],
        gender: i % 2 === 0 ? 'female' : 'male',
        annual_income_inr: [30000, 100000, 220000][i % 3],
        occupation: occupations[i % occupations.length],
        ration_card_type: rationTypes[i % rationTypes.length],
        is_income_tax_payer: false,
        has_bank_account: true,
      },
      version: 1,
    });
    if (i === 0) {
      await db.insert(resultLinks).values({
        tokenHash: hashToken('demo-results-arsikere'),
        publicCode: 'demo-results-arsikere',
        profileId: Number(insProf.insertId),
        expiresAt: daysFromNow(30),
      });
    }
  }

  // Seed WhatsApp simulator conversation
  const [insConv] = await db.insert(conversations).values({
    orgId: kalpaOrgId,
    phoneLabel: '+91 98450 •••12 (Savitha, Arsikere)',
    language: 'kn',
    status: 'active',
  });
  await db.insert(messages).values([
    {
      conversationId: Number(insConv.insertId),
      direction: 'in',
      kind: 'text',
      body: 'ನಮಸ್ಕಾರ, ನನ್ನ ದರ್ಜಿ ಅಂಗಡಿಗೆ ಯಾವ ಸರ್ಕಾರಿ ಯೋಜನೆ ಸಿಗುತ್ತದೆ?',
    },
    {
      conversationId: Number(insConv.insertId),
      direction: 'out',
      kind: 'buttons',
      body: `ನಮಸ್ಕಾರ! ಹಕ್ಕು ಉಚಿತ ಸೇವೆ. 10 ಸರಳ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.\n${CREDIT.whatsappWelcomeLine}\n\n1/10: ನೀವು ಕರ್ನಾಟಕದ ಯಾವ ಜಿಲ್ಲೆಯಲ್ಲಿ ವಾಸಿಸುತ್ತಿದ್ದೀರಿ?`,
      meta: { options: ['Hassan', 'Mysuru', 'Tumakuru'] },
    },
    {
      conversationId: Number(insConv.insertId),
      direction: 'in',
      kind: 'voice',
      body: 'Voice note (4s) — Transcript: "ಹಾಸನ ಜಿಲ್ಲೆ, ಅರಸೀಕೆರೆ ಪಟ್ಟಣ"',
    },
    {
      conversationId: Number(insConv.insertId),
      direction: 'out',
      kind: 'checklist',
      body: 'ನಿಮ್ಮ ಉತ್ತರಗಳಿಗೆ 4 ಯೋಜನೆಗಳು ಅರ್ಹವಾಗುವ ಸಾಧ್ಯತೆ ಇದೆ:\n1. ಗೃಹ ಲಕ್ಷ್ಮಿ — ₹24,000/ವರ್ಷ\n2. ಉದ್ಯೋಗಿನಿ — ₹3,00,000 ವರೆಗೆ ಸಾಲ (30%–50% ಸಬ್ಸಿಡಿ)\n3. ಪಿಎಂ ವಿಶ್ವಕರ್ಮ — ₹15,000 ಟೂಲ್‌ಕಿಟ್\n\nಅಂತಿಮ ನಿರ್ಧಾರವನ್ನು ಇಲಾಖೆ ತೆಗೆದುಕೊಳ್ಳುತ್ತದೆ. ಯಾರಿಗೂ ಹಣ ನೀಡಬೇಡಿ.',
    },
  ]);

  // Seed initial notifications and job runs
  await db.insert(notifications).values([
    {
      userId: kalpaAdminId,
      orgId: kalpaOrgId,
      title: '4 follow-ups due this week',
      body: 'Check pending Tahsildar income certificates for Hassan caseload.',
      link: '/console/followups',
    },
    {
      userId: reviewerId,
      title: 'All 14 published schemes verified',
      body: 'Every published scheme has official source citations and passing test profiles.',
      link: '/content/schemes',
    },
  ]);

  await db.insert(jobRuns).values([
    { jobName: 'staleness-check', status: 'completed', summary: 'Checked all published schemes; 0 stale (>90 days).', finishedAt: now },
    { jobName: 'consent-expiry', status: 'completed', summary: 'Checked active consents; 0 expired.', finishedAt: now },
    { jobName: 'followup-reminders', status: 'completed', summary: 'Queued reminders for upcoming agent follow-ups.', finishedAt: now },
  ]);

  await db.insert(auditLog).values({
    orgId: kalpaOrgId,
    actorUserId: kalpaAdminId,
    action: 'seed.completed',
    targetType: 'system',
    meta: { schemes: evaluableSchemes.length, orgs: 3 },
  });

  console.log(`[Seed] Completed successfully: ${evaluableSchemes.length} curated official schemes, 3 orgs, 12 users, 42 cases.`);
}

// Allow CLI execution: pnpm tsx server/seed.ts
if (process.argv[1] && process.argv[1].endsWith('seed.ts')) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}

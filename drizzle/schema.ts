/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import {
  boolean,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core';

// ============================================================================
// 1. IDENTITY & MULTI-TENANCY
// ============================================================================

export const users = mysqlTable('users', {
  id: int('id').autoincrement().primaryKey(),
  email: varchar('email', { length: 320 }).notNull().unique(),
  name: varchar('name', { length: 200 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  platformRole: mysqlEnum('platform_role', ['none', 'admin', 'content_editor', 'content_reviewer'])
    .default('none')
    .notNull(),
  failedLogins: int('failed_logins').default(0).notNull(),
  lockedUntil: timestamp('locked_until'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const sessions = mysqlTable(
  'sessions',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id').notNull(),
    tokenHash: varchar('token_hash', { length: 128 }).notNull().unique(),
    stepUpUntil: timestamp('step_up_until'),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('sessions_user_idx').on(t.userId)]
);

export const orgs = mysqlTable('orgs', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  kind: mysqlEnum('kind', ['ngo', 'bank', 'csr', 'employer']).notNull(),
  district: varchar('district', { length: 120 }).notNull(),
  plan: varchar('plan', { length: 64 }).default('community').notNull(),
  isDemo: boolean('is_demo').default(false).notNull(),
  consentTexts: json('consent_texts').$type<Record<string, string>>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const memberships = mysqlTable(
  'memberships',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id').notNull(),
    orgId: int('org_id').notNull(),
    role: mysqlEnum('role', ['org_admin', 'field_agent', 'partner_analyst']).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [uniqueIndex('memberships_user_org_uidx').on(t.userId, t.orgId)]
);

export const invites = mysqlTable('invites', {
  id: int('id').autoincrement().primaryKey(),
  orgId: int('org_id').notNull(),
  email: varchar('email', { length: 320 }).notNull(),
  role: mysqlEnum('role', ['org_admin', 'field_agent', 'partner_analyst']).notNull(),
  tokenHash: varchar('token_hash', { length: 128 }).notNull().unique(),
  invitedBy: int('invited_by').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  usedAt: timestamp('used_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const passwordResets = mysqlTable('password_resets', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id').notNull(),
  tokenHash: varchar('token_hash', { length: 128 }).notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  usedAt: timestamp('used_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============================================================================
// 2. SCHEME CATALOGUE (GLOBAL & VERSIONED)
// ============================================================================

export const schemes = mysqlTable('schemes', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 140 }).notNull().unique(),
  names: json('names').$type<{ en: string; kn: string; hi: string }>().notNull(),
  summary: json('summary').$type<{ en: string; kn: string; hi: string }>().notNull(),
  level: mysqlEnum('level', ['central', 'karnataka']).notNull(),
  department: varchar('department', { length: 255 }).notNull(),
  benefitType: mysqlEnum('benefit_type', [
    'cash',
    'subsidy',
    'loan',
    'insurance',
    'pension',
    'scholarship',
    'service',
  ]).notNull(),
  valueModel: json('value_model')
    .$type<{
      kind: 'cash_yearly' | 'subsidy' | 'loan_limit' | 'insurance_cover' | 'pension_yearly' | 'scholarship' | 'service';
      statedAmountInr?: number | null;
      displayLabel: { en: string; kn: string; hi: string };
    }>()
    .notNull(),
  howToApply: json('how_to_apply')
    .$type<{
      mode: 'portal' | 'office' | 'both';
      portalUrl?: string;
      portalName?: string;
      office?: string;
      helpline?: string;
      steps: { en: string[]; kn: string[]; hi: string[] };
    }>()
    .notNull(),
  documents: json('documents').$type<string[]>().notNull(),
  deadlines: varchar('deadlines', { length: 255 }),
  status: mysqlEnum('status', ['open', 'closed', 'paused']).default('open').notNull(),
  currentVersionId: int('current_version_id'),
  lastCheckedAt: timestamp('last_checked_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const schemeVersions = mysqlTable(
  'scheme_versions',
  {
    id: int('id').autoincrement().primaryKey(),
    schemeId: int('scheme_id').notNull(),
    version: int('version').notNull(),
    rule: json('rule').$type<Record<string, unknown>>().notNull(),
    clauses: json('clauses').$type<unknown[]>().notNull(),
    exclusions: json('exclusions').$type<string[]>().notNull(),
    prerequisites: json('prerequisites').$type<string[]>().notNull(),
    editorId: int('editor_id').notNull(),
    reviewerId: int('reviewer_id'),
    status: mysqlEnum('status', ['draft', 'in_review', 'published', 'rejected']).default('draft').notNull(),
    changeNote: text('change_note').notNull(),
    publishedAt: timestamp('published_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('sv_scheme_idx').on(t.schemeId)]
);

export const schemeSources = mysqlTable(
  'scheme_sources',
  {
    id: int('id').autoincrement().primaryKey(),
    schemeId: int('scheme_id').notNull(),
    url: varchar('url', { length: 512 }).notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    kind: mysqlEnum('kind', ['scheme_page', 'notification', 'guideline']).default('scheme_page').notNull(),
    checkedAt: timestamp('checked_at').defaultNow().notNull(),
    excerpt: text('excerpt').notNull(),
  },
  (t) => [index('ss_scheme_idx').on(t.schemeId)]
);

export const schemeTests = mysqlTable(
  'scheme_tests',
  {
    id: int('id').autoincrement().primaryKey(),
    schemeId: int('scheme_id').notNull(),
    label: varchar('label', { length: 200 }).notNull(),
    profile: json('profile').$type<Record<string, unknown>>().notNull(),
    expectedResult: mysqlEnum('expected_result', ['likely_eligible', 'need_more_info', 'not_eligible']).notNull(),
  },
  (t) => [index('st_scheme_idx').on(t.schemeId)]
);

export const documentTypes = mysqlTable('document_types', {
  id: int('id').autoincrement().primaryKey(),
  code: varchar('code', { length: 80 }).notNull().unique(),
  names: json('names').$type<{ en: string; kn: string; hi: string }>().notNull(),
  whereToGet: json('where_to_get').$type<{ en: string; kn: string; hi: string }>().notNull(),
  typicalValidity: varchar('typical_validity', { length: 120 }).notNull(),
  ocrHints: json('ocr_hints').$type<string[]>().notNull(),
});

// ============================================================================
// 3. PEOPLE, PROFILES, RESULTS, DOCUMENTS & CASES
// ============================================================================

export const sessionsPublic = mysqlTable('sessions_public', {
  id: int('id').autoincrement().primaryKey(),
  tokenHash: varchar('token_hash', { length: 128 }).notNull().unique(),
  language: mysqlEnum('language', ['en', 'kn', 'hi']).default('en').notNull(),
  channel: mysqlEnum('channel', ['web', 'whatsapp', 'assisted']).default('web').notNull(),
  skippedFields: json('skipped_fields').$type<string[]>().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const applicants = mysqlTable(
  'applicants',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id'),
    displayName: varchar('display_name', { length: 180 }),
    phoneCiphertext: text('phone_ciphertext'),
    district: varchar('district', { length: 120 }),
    language: mysqlEnum('language', ['en', 'kn', 'hi']).default('en').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('app_org_idx').on(t.orgId)]
);

export const profiles = mysqlTable(
  'profiles',
  {
    id: int('id').autoincrement().primaryKey(),
    applicantId: int('applicant_id'),
    publicSessionId: int('public_session_id'),
    answers: json('answers').$type<Record<string, unknown>>().notNull(),
    sensitiveCiphertext: text('sensitive_ciphertext'),
    version: int('version').default(1).notNull(),
    rulesStale: boolean('rules_stale').default(false).notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index('prof_app_idx').on(t.applicantId), index('prof_sess_idx').on(t.publicSessionId)]
);

export const matches = mysqlTable(
  'matches',
  {
    id: int('id').autoincrement().primaryKey(),
    profileId: int('profile_id').notNull(),
    schemeId: int('scheme_id').notNull(),
    schemeVersionId: int('scheme_version_id').notNull(),
    result: mysqlEnum('result', ['likely_eligible', 'need_more_info', 'not_eligible']).notNull(),
    failedClause: varchar('failed_clause', { length: 120 }),
    missingFields: json('missing_fields').$type<string[]>().notNull(),
    valueEstimateInr: int('value_estimate_inr'),
    computedAt: timestamp('computed_at').defaultNow().notNull(),
  },
  (t) => [index('matches_profile_idx').on(t.profileId)]
);

export const resultLinks = mysqlTable('result_links', {
  id: int('id').autoincrement().primaryKey(),
  tokenHash: varchar('token_hash', { length: 128 }).notNull().unique(),
  publicCode: varchar('public_code', { length: 64 }),
  profileId: int('profile_id').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  revokedAt: timestamp('revoked_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const documents = mysqlTable(
  'documents',
  {
    id: int('id').autoincrement().primaryKey(),
    applicantId: int('applicant_id'),
    profileId: int('profile_id'),
    docTypeCode: varchar('doc_type_code', { length: 80 }).notNull(),
    filePath: varchar('file_path', { length: 512 }).notNull(),
    checkResult: json('check_result')
      .$type<{
        typeMatch: boolean;
        readable: boolean;
        expired: boolean;
        summary: string;
        ocrSnippet: string;
      }>()
      .notNull(),
    aadhaarMasked: boolean('aadhaar_masked').default(false).notNull(),
    uploadedBy: int('uploaded_by'),
    deleteAfter: timestamp('delete_after').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('docs_app_idx').on(t.applicantId), index('docs_prof_idx').on(t.profileId)]
);

export const cases = mysqlTable(
  'cases',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id').notNull(),
    applicantId: int('applicant_id').notNull(),
    profileId: int('profile_id'),
    agentId: int('agent_id').notNull(),
    status: mysqlEnum('status', ['open', 'in_progress', 'submitted', 'closed']).default('open').notNull(),
    notes: text('notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index('cases_org_idx').on(t.orgId), index('cases_agent_idx').on(t.agentId)]
);

export const applications = mysqlTable(
  'applications',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id'),
    applicantId: int('applicant_id'),
    profileId: int('profile_id'),
    caseId: int('case_id'),
    schemeId: int('scheme_id').notNull(),
    mode: mysqlEnum('mode', ['portal', 'office']).default('portal').notNull(),
    submittedOn: timestamp('submitted_on'),
    ackNumber: varchar('ack_number', { length: 120 }),
    status: mysqlEnum('status', [
      'preparing',
      'submitted',
      'under_review',
      'approved',
      'rejected',
      'benefit_received',
    ])
      .default('preparing')
      .notNull(),
    outcome: text('outcome'),
    benefitReceivedInr: int('benefit_received_inr'),
    notes: text('notes'),
    updatedBy: int('updated_by'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index('apps_org_idx').on(t.orgId), index('apps_case_idx').on(t.caseId)]
);

export const followups = mysqlTable(
  'followups',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id').notNull(),
    caseId: int('case_id').notNull(),
    applicationId: int('application_id'),
    assigneeId: int('assignee_id').notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    dueAt: timestamp('due_at').notNull(),
    doneAt: timestamp('done_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('fu_org_idx').on(t.orgId), index('fu_assignee_idx').on(t.assigneeId)]
);

export const consents = mysqlTable(
  'consents',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id').notNull(),
    applicantId: int('applicant_id'),
    profileId: int('profile_id'),
    tokenHash: varchar('token_hash', { length: 128 }).notNull().unique(),
    publicToken: varchar('public_token', { length: 64 }),
    purpose: varchar('purpose', { length: 255 }).notNull(),
    scope: json('scope')
      .$type<{ fields: string[]; includeResults: boolean; includeSensitive: boolean }>()
      .notNull(),
    status: mysqlEnum('status', ['pending', 'granted', 'declined', 'revoked', 'expired'])
      .default('pending')
      .notNull(),
    channel: mysqlEnum('channel', ['web', 'whatsapp', 'assisted']).default('web').notNull(),
    evidence: varchar('evidence', { length: 255 }),
    grantedAt: timestamp('granted_at'),
    expiresAt: timestamp('expires_at').notNull(),
    revokedAt: timestamp('revoked_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('consents_org_idx').on(t.orgId)]
);

export const conversations = mysqlTable(
  'conversations',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id'),
    phoneLabel: varchar('phone_label', { length: 64 }).notNull(),
    language: mysqlEnum('language', ['en', 'kn', 'hi']).default('kn').notNull(),
    publicSessionId: int('public_session_id'),
    status: mysqlEnum('status', ['active', 'stopped']).default('active').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index('conv_org_idx').on(t.orgId)]
);

export const messages = mysqlTable(
  'messages',
  {
    id: int('id').autoincrement().primaryKey(),
    conversationId: int('conversation_id').notNull(),
    direction: mysqlEnum('direction', ['in', 'out']).notNull(),
    kind: mysqlEnum('kind', ['text', 'voice', 'buttons', 'checklist']).default('text').notNull(),
    body: text('body').notNull(),
    meta: json('meta').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('msg_conv_idx').on(t.conversationId)]
);

// ============================================================================
// 4. PARTNERS, WEBHOOKS, SYSTEM & VIDEOS
// ============================================================================

export const apiKeys = mysqlTable(
  'api_keys',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id').notNull(),
    name: varchar('name', { length: 120 }).notNull(),
    prefix: varchar('prefix', { length: 24 }).notNull(),
    keyHash: varchar('key_hash', { length: 128 }).notNull().unique(),
    scopes: json('scopes').$type<string[]>().notNull(),
    revokedAt: timestamp('revoked_at'),
    createdBy: int('created_by').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('ak_org_idx').on(t.orgId)]
);

export const partnerRequests = mysqlTable(
  'partner_requests',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id').notNull(),
    consentId: int('consent_id').notNull(),
    applicantRef: varchar('applicant_ref', { length: 120 }).notNull(),
    status: mysqlEnum('status', ['pending_consent', 'ready', 'declined', 'revoked'])
      .default('pending_consent')
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('pr_org_idx').on(t.orgId)]
);

export const verifiedApplications = mysqlTable(
  'verified_applications',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id').notNull(),
    applicationId: int('application_id').notNull(),
    verifiedBy: int('verified_by').notNull(),
    documentsChecked: boolean('documents_checked').default(true).notNull(),
    verifiedAt: timestamp('verified_at').defaultNow().notNull(),
  },
  (t) => [index('va_org_idx').on(t.orgId)]
);

export const usageEvents = mysqlTable(
  'usage_events',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id').notNull(),
    kind: varchar('kind', { length: 64 }).notNull(),
    refId: int('ref_id'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('ue_org_idx').on(t.orgId)]
);

export const statements = mysqlTable(
  'statements',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id').notNull(),
    period: varchar('period', { length: 32 }).notNull(),
    verifiedCount: int('verified_count').default(0).notNull(),
    label: varchar('label', { length: 120 }).default('Usage statement: no payment collected').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('stmt_org_idx').on(t.orgId)]
);

export const webhooksOut = mysqlTable(
  'webhooks_out',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id').notNull(),
    url: varchar('url', { length: 512 }).notNull(),
    secretCiphertext: text('secret_ciphertext').notNull(),
    events: json('events').$type<string[]>().notNull(),
    active: boolean('active').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('wh_org_idx').on(t.orgId)]
);

export const webhookDeliveries = mysqlTable(
  'webhook_deliveries',
  {
    id: int('id').autoincrement().primaryKey(),
    webhookId: int('webhook_id').notNull(),
    event: varchar('event', { length: 64 }).notNull(),
    payload: json('payload').$type<Record<string, unknown>>().notNull(),
    statusCode: int('status_code'),
    deliveredAt: timestamp('delivered_at').defaultNow().notNull(),
  },
  (t) => [index('whd_wh_idx').on(t.webhookId)]
);

export const notifications = mysqlTable(
  'notifications',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id').notNull(),
    orgId: int('org_id'),
    title: varchar('title', { length: 200 }).notNull(),
    body: text('body').notNull(),
    link: varchar('link', { length: 255 }),
    readAt: timestamp('read_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('notif_user_idx').on(t.userId)]
);

export const auditLog = mysqlTable(
  'audit_log',
  {
    id: int('id').autoincrement().primaryKey(),
    orgId: int('org_id'),
    actorUserId: int('actor_user_id'),
    action: varchar('action', { length: 120 }).notNull(),
    targetType: varchar('target_type', { length: 80 }).notNull(),
    targetId: varchar('target_id', { length: 80 }),
    meta: json('meta').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('audit_org_idx').on(t.orgId)]
);

export const jobRuns = mysqlTable('job_runs', {
  id: int('id').autoincrement().primaryKey(),
  jobName: varchar('job_name', { length: 100 }).notNull(),
  status: mysqlEnum('status', ['running', 'completed', 'failed']).notNull(),
  summary: varchar('summary', { length: 255 }),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  finishedAt: timestamp('finished_at'),
});

export const outbox = mysqlTable('outbox', {
  id: int('id').autoincrement().primaryKey(),
  channel: mysqlEnum('channel', ['email', 'whatsapp']).default('email').notNull(),
  recipient: varchar('recipient', { length: 320 }).notNull(),
  subject: varchar('subject', { length: 255 }).notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const videos = mysqlTable('videos', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  chapterNumber: int('chapter_number'),
  durationSeconds: int('duration_seconds').notNull(),
  mp4Url1080: varchar('mp4_url_1080', { length: 512 }).notNull(),
  mp4Url720: varchar('mp4_url_720', { length: 512 }),
  webmUrl: varchar('webm_url', { length: 512 }),
  posterUrl: varchar('poster_url', { length: 512 }).notNull(),
  captionsUrl: varchar('captions_url', { length: 512 }),
  chaptersUrl: varchar('chapters_url', { length: 512 }),
  transcript: text('transcript'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

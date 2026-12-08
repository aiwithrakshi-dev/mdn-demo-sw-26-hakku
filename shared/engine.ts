/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import jsonLogic from 'json-logic-js';
import {
  ALLOWED_PROFILE_FIELDS,
  ApplicantProfile,
  Language,
  QUESTIONS,
  QuestionDef,
  SENSITIVE_FIELDS,
} from './profile';

export type ClauseTruth = 'true' | 'false' | 'unknown';
export type MatchStatus = 'likely_eligible' | 'need_more_info' | 'not_eligible';

export interface RuleClause {
  id: string;
  logic: Record<string, unknown>;
  fields: string[];
  explanation: Record<Language, string>;
  sourceUrl: string;
  sourceTitle: string;
  checkedAt: string;
  whatCouldChange?: Record<Language, string>;
}

export interface SchemeValueModel {
  kind: 'cash_yearly' | 'subsidy' | 'loan_limit' | 'insurance_cover' | 'pension_yearly' | 'scholarship' | 'service';
  statedAmountInr?: number | null;
  displayLabel: Record<Language, string>;
}

export interface EvaluableScheme {
  id: number;
  slug: string;
  names: Record<Language, string>;
  level: 'central' | 'karnataka';
  department: string;
  benefitType: string;
  valueModel: SchemeValueModel;
  clauses: RuleClause[];
  exclusions?: string[];
  prerequisites?: string[];
  versionId: number;
  lastCheckedAt: string;
  status: 'open' | 'closed' | 'paused';
  howToApply: {
    mode: 'portal' | 'office' | 'both';
    portalUrl?: string;
    portalName?: string;
    office?: string;
    steps: Record<Language, string[]>;
  };
  documents: string[];
}

export interface EvaluatedClause {
  id: string;
  status: ClauseTruth;
  explanation: Record<Language, string>;
  sourceUrl: string;
  sourceTitle: string;
  checkedAt: string;
  missingFields: string[];
  whatCouldChange?: Record<Language, string>;
}

export interface SchemeMatch {
  schemeId: number;
  schemeSlug: string;
  schemeVersionId: number;
  status: MatchStatus;
  estimatedYearlyValueInr: number | null;
  valueCategory: 'stated_value' | 'valuable_support';
  clauses: EvaluatedClause[];
  metClauses: EvaluatedClause[];
  failedClauses: EvaluatedClause[];
  unknownClauses: EvaluatedClause[];
  missingFields: string[];
  prerequisiteNotes: string[];
  disclaimer: string;
}

/**
 * Extract all `var` references from a JSON Logic expression to validate against ALLOWED_PROFILE_FIELDS.
 */
export function extractLogicVars(logic: unknown): string[] {
  const vars = new Set<string>();
  function walk(node: unknown) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      if (k === 'var') {
        if (typeof v === 'string') vars.add(v);
        else if (Array.isArray(v) && typeof v[0] === 'string') vars.add(v[0]);
      } else {
        walk(v);
      }
    }
  }
  walk(logic);
  return Array.from(vars);
}

/**
 * Validate that every field referenced by a rule exists in shared/profile.ts.
 */
export function validateClauses(clauses: RuleClause[]): { valid: boolean; invalidFields: string[] } {
  const invalid: string[] = [];
  for (const c of clauses) {
    const vars = extractLogicVars(c.logic);
    for (const v of vars) {
      if (!ALLOWED_PROFILE_FIELDS.has(v)) invalid.push(v);
    }
  }
  return { valid: invalid.length === 0, invalidFields: Array.from(new Set(invalid)) };
}

/**
 * Evaluate a single clause with three-valued logic:
 * - If any required field is undefined or 'prefer_not_to_say', return 'unknown'
 * - Otherwise evaluate JSON Logic strictly to 'true' or 'false'
 */
export function evaluateClause(clause: RuleClause, profile: ApplicantProfile): EvaluatedClause {
  const vars = clause.fields.length > 0 ? clause.fields : extractLogicVars(clause.logic);
  const missing: string[] = [];

  for (const field of vars) {
    const val = (profile as Record<string, unknown>)[field];
    if (val === undefined || val === null || val === '' || val === 'prefer_not_to_say') {
      missing.push(field);
    }
  }

  if (missing.length > 0) {
    return {
      id: clause.id,
      status: 'unknown',
      explanation: clause.explanation,
      sourceUrl: clause.sourceUrl,
      sourceTitle: clause.sourceTitle,
      checkedAt: clause.checkedAt,
      missingFields: missing,
      whatCouldChange: clause.whatCouldChange,
    };
  }

  const passed = Boolean(jsonLogic.apply(clause.logic as jsonLogic.RulesLogic, profile));
  return {
    id: clause.id,
    status: passed ? 'true' : 'false',
    explanation: clause.explanation,
    sourceUrl: clause.sourceUrl,
    sourceTitle: clause.sourceTitle,
    checkedAt: clause.checkedAt,
    missingFields: [],
    whatCouldChange: clause.whatCouldChange,
  };
}

/**
 * Evaluate a scheme against a profile using three-valued logic.
 */
export function evaluateScheme(scheme: EvaluableScheme, profile: ApplicantProfile): SchemeMatch {
  const evaluated = scheme.clauses.map((c) => evaluateClause(c, profile));
  const metClauses = evaluated.filter((c) => c.status === 'true');
  const failedClauses = evaluated.filter((c) => c.status === 'false');
  const unknownClauses = evaluated.filter((c) => c.status === 'unknown');

  const missingSet = new Set<string>();
  for (const u of unknownClauses) {
    for (const f of u.missingFields) missingSet.add(f);
  }

  let status: MatchStatus;
  if (failedClauses.length > 0) {
    status = 'not_eligible';
  } else if (unknownClauses.length > 0) {
    status = 'need_more_info';
  } else {
    status = 'likely_eligible';
  }

  const stated = scheme.valueModel.statedAmountInr ?? null;
  const prerequisiteNotes: string[] = [];
  if (scheme.prerequisites?.includes('bank_account') && profile.has_bank_account === false) {
    prerequisiteNotes.push(
      'Needs a bank account: you can open a zero-balance account under PM Jan Dhan Yojana (PMJDY) at any bank branch.'
    );
  }

  return {
    schemeId: scheme.id,
    schemeSlug: scheme.slug,
    schemeVersionId: scheme.versionId,
    status,
    estimatedYearlyValueInr: stated,
    valueCategory: stated && stated > 0 ? 'stated_value' : 'valuable_support',
    clauses: evaluated,
    metClauses,
    failedClauses,
    unknownClauses,
    missingFields: Array.from(missingSet),
    prerequisiteNotes,
    disclaimer: 'Likely eligible based on official rules. The department makes the final decision.',
  };
}

/**
 * Evaluate and rank all open schemes.
 * Ranking order:
 * 1. Status group: likely_eligible -> need_more_info -> not_eligible
 * 2. Stated yearly cash/pension/subsidy value (descending); insurance cover ranked after direct cash;
 *    schemes without stated value grouped under "Valuable support" (never invented).
 */
export function evaluateAndRankSchemes(
  schemes: EvaluableScheme[],
  profile: ApplicantProfile
): Array<{ scheme: EvaluableScheme; match: SchemeMatch }> {
  const results = schemes
    .filter((s) => s.status === 'open')
    .map((scheme) => ({
      scheme,
      match: evaluateScheme(scheme, profile),
    }));

  const statusOrder: Record<MatchStatus, number> = {
    likely_eligible: 0,
    need_more_info: 1,
    not_eligible: 2,
  };

  const kindWeight = (kind: SchemeValueModel['kind']) => {
    switch (kind) {
      case 'cash_yearly':
      case 'pension_yearly':
        return 1.0;
      case 'subsidy':
      case 'scholarship':
        return 0.7;
      case 'loan_limit':
        return 0.15;
      case 'insurance_cover':
        return 0.1;
      default:
        return 0.05;
    }
  };

  results.sort((a, b) => {
    const sa = statusOrder[a.match.status];
    const sb = statusOrder[b.match.status];
    if (sa !== sb) return sa - sb;

    const valA = (a.match.estimatedYearlyValueInr ?? 0) * kindWeight(a.scheme.valueModel.kind);
    const valB = (b.match.estimatedYearlyValueInr ?? 0) * kindWeight(b.scheme.valueModel.kind);
    if (valB !== valA) return valB - valA;

    return a.scheme.names.en.localeCompare(b.scheme.names.en);
  });

  return results;
}

/**
 * Dynamic Question Planner (Section 9.5):
 * 1. Start with the 5 core questions (district, area_type, age, annual_income_inr, occupation).
 * 2. Choose each next question to settle the highest total value of unresolved schemes,
 *    divided by sensitivity cost (sensitive fields have 2.5x cost so only asked when truly needed).
 * 3. Stop at maxQuestions (default 10) or earlier when no valuable unresolved schemes remain.
 */
export function selectNextQuestion(
  schemes: EvaluableScheme[],
  profile: ApplicantProfile,
  skippedFields: string[] = [],
  maxQuestions = 10
): {
  question: QuestionDef | null;
  answeredCount: number;
  totalPlanned: number;
  done: boolean;
} {
  const skipped = new Set(skippedFields);
  const answeredFields = Object.entries(profile).filter(
    ([, v]) => v !== undefined && v !== null && v !== ''
  );
  const answeredCount = answeredFields.length;

  // Step 1: Core 5 questions in order
  const coreQuestions = QUESTIONS.filter((q) => q.coreOrder !== undefined).sort(
    (a, b) => (a.coreOrder ?? 99) - (b.coreOrder ?? 99)
  );

  for (const q of coreQuestions) {
    const val = (profile as Record<string, unknown>)[q.field];
    if (val === undefined && !skipped.has(q.field)) {
      return {
        question: q,
        answeredCount,
        totalPlanned: maxQuestions,
        done: false,
      };
    }
  }

  if (answeredCount + skipped.size >= maxQuestions) {
    return { question: null, answeredCount, totalPlanned: maxQuestions, done: true };
  }

  // Step 2: Score unanswered fields by unresolved scheme value / sensitivity cost
  const ranked = evaluateAndRankSchemes(schemes, profile);
  const unresolved = ranked.filter((r) => r.match.status === 'need_more_info');

  if (unresolved.length === 0) {
    return { question: null, answeredCount, totalPlanned: Math.max(answeredCount, 5), done: true };
  }

  const fieldScores = new Map<string, number>();
  for (const { scheme, match } of unresolved) {
    const valueWeight = Math.max(scheme.valueModel.statedAmountInr ?? 12000, 12000);
    for (const f of match.missingFields) {
      if (skipped.has(f)) continue;
      if ((profile as Record<string, unknown>)[f] !== undefined) continue;
      const isSensitive = SENSITIVE_FIELDS.includes(f as keyof ApplicantProfile);
      const cost = isSensitive ? 2.5 : 1.0;
      fieldScores.set(f, (fieldScores.get(f) ?? 0) + valueWeight / cost);
    }
  }

  let bestQuestion: QuestionDef | null = null;
  let bestScore = -1;
  for (const q of QUESTIONS) {
    const score = fieldScores.get(q.field) ?? 0;
    if (score > bestScore && score > 0) {
      bestScore = score;
      bestQuestion = q;
    }
  }

  if (!bestQuestion) {
    return { question: null, answeredCount, totalPlanned: Math.max(answeredCount, 5), done: true };
  }

  return {
    question: bestQuestion,
    answeredCount,
    totalPlanned: maxQuestions,
    done: false,
  };
}

/**
 * Format INR amounts with Indian digit grouping (e.g. ₹1,20,000).
 */
export function formatInr(amount: number): string {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

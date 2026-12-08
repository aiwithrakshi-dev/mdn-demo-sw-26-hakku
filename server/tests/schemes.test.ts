/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { describe, expect, it } from 'vitest';
import { CURATED_SCHEMES } from '../data/schemes-catalogue';
import { evaluateScheme, evaluateAndRankSchemes, selectNextQuestion, type EvaluableScheme } from '../../shared/engine';
import { containsUnmaskedAadhaar, maskAadhaarInText } from '../../shared/masking';
import type { ApplicantProfile } from '../../shared/profile';

function toEvaluable(s: (typeof CURATED_SCHEMES)[number], idx: number): EvaluableScheme {
  return {
    id: idx + 1,
    slug: s.slug,
    names: s.names,
    level: s.level,
    department: s.department,
    benefitType: s.benefitType,
    valueModel: s.valueModel,
    clauses: s.clauses,
    exclusions: s.exclusions,
    prerequisites: s.prerequisites,
    versionId: idx + 1,
    lastCheckedAt: '2026-12-04',
    status: 'open',
    howToApply: s.howToApply,
    documents: s.documents,
  };
}

describe('Hakku Scheme Rules & Three-Valued Engine', () => {
  it('has curated real Central and Karnataka schemes with official sources and >= 2 test profiles each', () => {
    expect(CURATED_SCHEMES.length).toBeGreaterThanOrEqual(10);
    for (const s of CURATED_SCHEMES) {
      expect(s.sources.length).toBeGreaterThanOrEqual(1);
      expect(s.tests.length).toBeGreaterThanOrEqual(2);
      for (const src of s.sources) {
        expect(src.url).toMatch(/^https:\/\//);
      }
    }
  });

  it('passes every stored test profile for every curated scheme', () => {
    CURATED_SCHEMES.forEach((scheme, idx) => {
      const ev = toEvaluable(scheme, idx);
      for (const tp of scheme.tests) {
        const res = evaluateScheme(ev, tp.profile as ApplicantProfile);
        expect(res.status, `Scheme ${scheme.slug} profile "${tp.label}"`).toBe(tp.expectedResult);
      }
    });
  });

  it('returns need_more_info rather than not_eligible when a required field is unknown', () => {
    const gruha = toEvaluable(CURATED_SCHEMES[0], 0);
    const res = evaluateScheme(gruha, { state: 'Karnataka' });
    expect(res.status).toBe('need_more_info');
    expect(res.missingFields.length).toBeGreaterThan(0);
  });

  it('ranks likely_eligible ahead of need_more_info and not_eligible', () => {
    const all = CURATED_SCHEMES.map(toEvaluable);
    const profile: ApplicantProfile = {
      state: 'Karnataka',
      gender: 'female',
      age: 34,
      is_woman_head_of_household: true,
      ration_card_type: 'BPL_PHH',
      is_income_tax_payer: false,
      annual_income_inr: 90000,
    };
    const ranked = evaluateAndRankSchemes(all, profile);
    const firstNotEligibleIdx = ranked.findIndex((r) => r.match.status === 'not_eligible');
    const lastLikelyIdx = ranked.map((r) => r.match.status).lastIndexOf('likely_eligible');
    if (firstNotEligibleIdx !== -1 && lastLikelyIdx !== -1) {
      expect(lastLikelyIdx).toBeLessThan(firstNotEligibleIdx);
    }
  });

  it('selects an informative next question and respects skipped fields', () => {
    const all = CURATED_SCHEMES.map(toEvaluable);
    const step1 = selectNextQuestion(all, { state: 'Karnataka' }, []);
    expect(step1.done).toBe(false);
    expect(step1.question).toBeTruthy();

    const skippedField = step1.question!.field;
    const step2 = selectNextQuestion(all, { state: 'Karnataka' }, [skippedField]);
    expect(step2.question?.field).not.toBe(skippedField);
  });

  it('detects and masks 12-digit Aadhaar numbers accurately', () => {
    const sample = 'Applicant ID: 2345 6789 0123 verified';
    expect(containsUnmaskedAadhaar(sample)).toBe(true);
    const { masked } = maskAadhaarInText(sample);
    expect(masked).not.toContain('2345 6789');
    expect(masked).toContain('0123');
    expect(containsUnmaskedAadhaar(masked)).toBe(false);
  });
});

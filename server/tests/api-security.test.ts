/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { describe, expect, it } from 'vitest';

const BASE = 'http://localhost:3000/api/v1';

async function loginAs(email: string, password = 'Demo@12345') {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(res.status).toBe(200);
  const cookie = res.headers.get('set-cookie')?.split(';')[0] || '';
  expect(cookie).toContain('hk_session=');
  return cookie;
}

describe('Hakku Live API Security, Isolation, Consent & Citizen Flows', () => {
  it('returns X-Built-By: mydesignnexus and healthy status', async () => {
    const res = await fetch(`${BASE}/health`);
    expect(res.status).toBe(200);
    expect(res.headers.get('x-built-by')).toBe('mydesignnexus');
  });

  it('runs a full citizen check and produces ranked results + downloadable practice form PDF', async () => {
    const start = await fetch(`${BASE}/check/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: 'en',
        presetAnswers: {
          state: 'Karnataka',
          gender: 'female',
          age: 34,
          is_woman_head_of_household: true,
          ration_card_type: 'BPL_PHH',
          is_income_tax_payer: false,
          annual_income_inr: 90000,
        },
      }),
    }).then((r) => r.json());

    expect(start.sessionToken).toBeTruthy();

    const results = await fetch(`${BASE}/check/${start.sessionToken}/results`).then((r) => r.json());
    expect(results.resultLinkToken).toBeTruthy();
    expect(results.groups.likely_eligible.length).toBeGreaterThanOrEqual(1);

    const pdfRes = await fetch(`${BASE}/documents/practice-form`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ schemeSlug: results.groups.likely_eligible[0].scheme.slug, profileId: results.profileId }),
    });
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers.get('content-type')).toContain('application/pdf');
    const buf = await pdfRes.arrayBuffer();
    expect(buf.byteLength).toBeGreaterThan(1000);
  }, 15000);

  it('enforces strict cross-organisation isolation (returns 404 across orgs)', async () => {
    const ashaCookie = await loginAs('admin@kalpavriksha.demo');
    const kiranCookie = await loginAs('admin@udupiyouth.demo');

    const ashaCases = await fetch(`${BASE}/console/cases`, { headers: { Cookie: ashaCookie } }).then((r) => r.json());
    expect(ashaCases.cases.length).toBeGreaterThan(0);
    const hassanCaseId = ashaCases.cases[0].id;

    // Udupi org admin attempting to read Hassan org's case MUST get 404
    const crossOrg = await fetch(`${BASE}/console/cases/${hassanCaseId}`, { headers: { Cookie: kiranCookie } });
    expect(crossOrg.status).toBe(404);
  }, 15000);

  it('enforces consent-first Partner API: 403 while pending, 200 after citizen grants, 403 after revoke', async () => {
    const bankCookie = await loginAs('analyst@malnadbank.demo');

    const created = await fetch(`${BASE}/consent-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: bankCookie },
      body: JSON.stringify({ purpose: 'Automated verification test', includeSensitive: false }),
    }).then((r) => r.json());

    expect(created.id).toBeTruthy();
    expect(created.publicToken).toBeTruthy();

    // Pending -> MUST return 403
    const before = await fetch(`${BASE}/consent-requests/${created.id}/results`, { headers: { Cookie: bankCookie } });
    expect(before.status).toBe(403);

    // Citizen grants consent
    const grant = await fetch(`${BASE}/consent/${created.publicToken}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision: 'granted' }),
    });
    expect(grant.status).toBe(200);

    // Granted -> 200 OK
    const after = await fetch(`${BASE}/consent-requests/${created.id}/results`, { headers: { Cookie: bankCookie } });
    expect(after.status).toBe(200);
    const payload = await after.json();
    expect(Array.isArray(payload.matches)).toBe(true);

    // Citizen revokes -> MUST return 403 again
    await fetch(`${BASE}/consent/${created.publicToken}/revoke`, { method: 'POST' });
    const revoked = await fetch(`${BASE}/consent-requests/${created.id}/results`, { headers: { Cookie: bankCookie } });
    expect(revoked.status).toBe(403);
  }, 15000);
});

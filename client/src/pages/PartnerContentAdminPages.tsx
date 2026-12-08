/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Key, Play, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import { ConsoleLayout } from '@/components/ConsoleLayout';
import {
  BrandLockup,
  CreditBar,
  DoorLogo,
  MatchBadge,
  SafetyNotice,
  WhatsAppContactButton,
} from '@/components/HakkuBrand';
import { apiRequest } from '@/lib/api';

/* -------------------------------------------------------------------------- */
/*  1. PARTNER API & CONSENT CONSOLE (/console/api)                            */
/* -------------------------------------------------------------------------- */

export function PartnerApiPage() {
  const [summary, setSummary] = useState<any>(null);
  const [purpose, setPurpose] = useState('Verify scheme eligibility for rural livelihood credit');
  const [newKey, setNewKey] = useState<string | null>(null);
  const [stepUpPwd, setStepUpPwd] = useState('Demo@12345');
  const [probeResult, setProbeResult] = useState<string | null>(null);

  const load = () => {
    apiRequest<any>('/console/api/summary').then(setSummary).catch(() => {});
  };
  useEffect(load, []);

  const createConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/consent-requests', {
      method: 'POST',
      body: JSON.stringify({ purpose, includeSensitive: false }),
    });
    load();
  };

  const createKey = async () => {
    await apiRequest('/auth/step-up', { method: 'POST', body: JSON.stringify({ password: stepUpPwd }) });
    const res = await apiRequest<{ rawKey: string }>('/console/api/keys', {
      method: 'POST',
      body: JSON.stringify({ name: 'Production Partner Key' }),
    });
    setNewKey(res.rawKey);
    load();
  };

  const testReadResults = async (consentId: number) => {
    setProbeResult('Checking...');
    try {
      const res = await apiRequest<any>(`/consent-requests/${consentId}/results`);
      setProbeResult(`200 OK — Returned ${res.matches?.length ?? 0} scheme matches (sensitive fields excluded).`);
    } catch (err: any) {
      setProbeResult(`${err.status || 403} BLOCKED — ${err.message}`);
    }
  };

  return (
    <ConsoleLayout title="Partner API & Citizen Consent">
      <div className="space-y-6">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
          <h2 className="font-bold text-base">1. Create a Consent Request</h2>
          <form onSubmit={createConsent} className="flex flex-wrap gap-3">
            <input
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="flex-1 min-w-[260px] px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold cursor-pointer">
              Create consent link
            </button>
          </form>

          {probeResult && (
            <div className="rounded-xl bg-[var(--paper-2)] border border-[var(--border)] px-4 py-3 text-xs font-mono">
              {probeResult}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-[var(--ink-3)] border-b border-[var(--border)]">
                <tr>
                  <th className="py-2 pr-4">ID</th>
                  <th className="py-2 pr-4">Purpose</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {(summary?.consentRequests || []).map((c: any) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-4 font-mono text-xs">#{c.id}</td>
                    <td className="py-2.5 pr-4">{c.purpose}</td>
                    <td className="py-2.5 pr-4 font-semibold uppercase text-xs">{c.status}</td>
                    <td className="py-2.5 flex flex-wrap gap-2">
                      {c.publicToken && (
                        <Link to={`/consent/${c.publicToken}`} className="text-xs font-semibold text-[var(--primary)] underline">
                          Open citizen consent page
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => testReadResults(c.id)}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold cursor-pointer"
                      >
                        Test API read
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Key className="w-4 h-4 text-[var(--primary)]" /> 2. API Keys (Step-Up Protected)
          </h2>
          <div className="flex flex-wrap gap-2 items-center">
            <input
              type="password"
              value={stepUpPwd}
              onChange={(e) => setStepUpPwd(e.target.value)}
              placeholder="Confirm password for step-up"
              className="px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-sm"
            />
            <button
              type="button"
              onClick={createKey}
              className="px-4 py-2 rounded-xl bg-[var(--ink)] text-[var(--paper)] text-xs font-semibold cursor-pointer"
            >
              Generate new API key
            </button>
          </div>
          {newKey && (
            <div className="rounded-xl bg-[var(--likely-soft)] text-[var(--likely)] p-3 text-xs font-mono break-all">
              New key (shown once): {newKey}
            </div>
          )}
          <ul className="text-xs space-y-1 text-[var(--ink-2)]">
            {(summary?.keys || []).map((k: any) => (
              <li key={k.id} className="font-mono">
                {k.name} · {k.prefix}••••••••
              </li>
            ))}
          </ul>
        </div>
      </div>
    </ConsoleLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. CONTENT REVIEW & TWO-PERSON RULE WORKFLOW (/content)                    */
/* -------------------------------------------------------------------------- */

export function ContentReviewPage() {
  const [schemesList, setSchemesList] = useState<any[]>([]);
  const [staleList, setStaleList] = useState<any[]>([]);
  const [stepUpPwd, setStepUpPwd] = useState('Demo@12345');
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = () => {
    apiRequest<{ schemes: any[] }>('/content/schemes').then((r) => setSchemesList(r.schemes || [])).catch(() => {});
    apiRequest<{ stale: any[] }>('/content/stale').then((r) => setStaleList(r.stale || [])).catch(() => {});
  };
  useEffect(load, []);

  const submitDraft = async (scheme: any) => {
    setFeedback(null);
    const currentClauses = scheme.versions?.[0]?.clauses || [];
    try {
      await apiRequest(`/content/schemes/${scheme.id}/draft`, {
        method: 'POST',
        body: JSON.stringify({
          clauses: currentClauses,
          changeNote: 'Routine verification of official notification text and limits.',
        }),
      });
      setFeedback(`Draft submitted for "${scheme.names.en}". A different reviewer must now approve it.`);
      load();
    } catch (e: any) {
      setFeedback(e?.message || 'Could not submit draft.');
    }
  };

  const reviewVersion = async (versionId: number, action: 'publish' | 'reject') => {
    setFeedback(null);
    try {
      await apiRequest('/auth/step-up', { method: 'POST', body: JSON.stringify({ password: stepUpPwd }) });
      await apiRequest(`/content/versions/${versionId}/review`, {
        method: 'POST',
        body: JSON.stringify({ action }),
      });
      setFeedback(`Version #${versionId} ${action === 'publish' ? 'approved & published' : 'rejected'}.`);
      load();
    } catch (e: any) {
      setFeedback(e?.message || 'Review failed.');
    }
  };

  const recheckScheme = async (schemeId: number) => {
    await apiRequest(`/content/schemes/${schemeId}/recheck`, { method: 'POST' });
    setFeedback('Marked official source as freshly checked today.');
    load();
  };

  return (
    <ConsoleLayout title="Content Review & Two-Person Rule Editor">
      <div className="space-y-6">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--paper-2)] p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--ink-2)]">
            Two-person review is strictly enforced by the server: the editor who drafts a version cannot approve it. Step-up password is required to publish.
          </p>
          <input
            type="password"
            value={stepUpPwd}
            onChange={(e) => setStepUpPwd(e.target.value)}
            aria-label="Step-up password"
            className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-xs"
          />
        </div>

        {feedback && (
          <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--primary-soft)] px-4 py-3 text-sm font-semibold text-[var(--primary)]">
            {feedback}
          </div>
        )}

        <div className="space-y-3">
          {schemesList.map((s) => {
            const pending = (s.versions || []).find((v: any) => v.status === 'in_review');
            return (
              <div key={s.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-base">{s.names.en}</h2>
                    <p className="text-xs text-[var(--ink-2)]">
                      {s.department} · {s.testProfiles?.length || 0} automated test profiles · Checked {String(s.lastCheckedAt).slice(0, 10)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => submitDraft(s)}
                      className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-semibold cursor-pointer"
                    >
                      Submit new draft
                    </button>
                    <button
                      type="button"
                      onClick={() => recheckScheme(s.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--paper-2)] text-xs font-semibold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Mark checked
                    </button>
                  </div>
                </div>

                {pending && (
                  <div className="rounded-xl bg-[var(--ask-soft)] border border-[var(--ask)]/30 p-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs">
                      <span className="font-bold text-[var(--ask)]">Pending Review (v{pending.version}):</span>{' '}
                      <span>{pending.changeNote}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => reviewVersion(pending.id, 'publish')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--likely)] text-white text-xs font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewVersion(pending.id, 'reject')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-semibold cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {staleList.length > 0 && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-2">
            <h3 className="font-bold text-sm">Freshness Audit ({staleList.length} schemes tracked)</h3>
            <p className="text-xs text-[var(--ink-2)]">
              Oldest checked scheme: {staleList[0]?.names?.en} ({staleList[0]?.daysSinceCheck} days ago).
            </p>
          </div>
        )}
      </div>
    </ConsoleLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. PLATFORM ADMIN (/admin)                                                 */
/* -------------------------------------------------------------------------- */

export function AdminPage() {
  const [data, setData] = useState<any>(null);
  const [jobMsg, setJobMsg] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<any>('/admin/overview').then(setData).catch(() => {});
  }, []);

  const runJob = async (jobId: string) => {
    const res = await apiRequest<{ ranAt: string }>('/admin/jobs/run', {
      method: 'POST',
      body: JSON.stringify({ jobId }),
    });
    setJobMsg(`Ran "${jobId}" cleanly at ${res.ranAt}`);
  };

  return (
    <ConsoleLayout title="Platform Administration">
      {!data ? (
        <p className="text-sm text-[var(--ink-2)]">Loading admin overview...</p>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="text-xs font-semibold uppercase text-[var(--ink-3)]">Organisations</p>
              <p className="text-3xl font-bold mt-1">{data.orgs.length}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="text-xs font-semibold uppercase text-[var(--ink-3)]">Staff & Platform Users</p>
              <p className="text-3xl font-bold mt-1">{data.users.length}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="text-xs font-semibold uppercase text-[var(--ink-3)]">Published Schemes</p>
              <p className="text-3xl font-bold mt-1">{data.schemeCount}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
            <h2 className="font-bold text-base">Scheduled Maintenance Jobs</h2>
            {jobMsg && <p className="text-xs font-mono text-[var(--likely)]">{jobMsg}</p>}
            <div className="space-y-2">
              {(data.jobs || []).map((j: any) => (
                <div key={j.id} className="flex items-center justify-between gap-3 py-2 border-b border-[var(--border)] last:border-0">
                  <div>
                    <p className="text-sm font-semibold">{j.name}</p>
                    <p className="text-xs text-[var(--ink-3)]">{j.schedule}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => runJob(j.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-semibold cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" /> Run now
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </ConsoleLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. DESIGN SYSTEM & ABOUT/CREDITS                                           */
/* -------------------------------------------------------------------------- */

export function DesignSystemPage() {
  return (
    <ConsoleLayout title="Design System — The Helpful Neighbour">
      <div className="space-y-8">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <h2 className="font-bold text-lg">Brand Mark & Semantic Status Badges</h2>
          <div className="flex flex-wrap items-center gap-6">
            <BrandLockup />
            <DoorLogo size={40} />
            <MatchBadge status="likely_eligible" />
            <MatchBadge status="need_more_info" />
            <MatchBadge status="not_eligible" />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <h2 className="font-bold text-lg">Core Palette Tokens</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
            {[
              { name: '--paper', bg: 'var(--paper)' },
              { name: '--paper-2', bg: 'var(--paper-2)' },
              { name: '--primary', bg: 'var(--primary)' },
              { name: '--likely', bg: 'var(--likely)' },
              { name: '--ask', bg: 'var(--ask)' },
            ].map((sw) => (
              <div key={sw.name} className="rounded-xl border border-[var(--border)] overflow-hidden">
                <div className="h-14" style={{ background: sw.bg }} />
                <p className="p-2 text-center">{sw.name}</p>
              </div>
            ))}
          </div>
        </div>

        <SafetyNotice />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <CreditBar />
          <WhatsAppContactButton variant="solid" />
        </div>
      </div>
    </ConsoleLayout>
  );
}

export function AboutCreditsPage() {
  return (
    <ConsoleLayout title="About Hakku & Credits">
      <div className="max-w-3xl space-y-6">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--primary)]">
            <ShieldCheck className="w-5 h-5" />
            <span>Hakku (ಹಕ್ಕು / हक़)</span>
          </div>
          <p className="text-sm text-[var(--ink-2)] leading-relaxed">
            Hakku is a free, citizen-first government scheme eligibility and application assistant for Central and Karnataka schemes in Kannada, Hindi, and English.
          </p>
          <CreditBar />
          <div className="pt-2">
            <WhatsAppContactButton variant="solid" size="md" />
          </div>
        </div>
        <SafetyNotice />
      </div>
    </ConsoleLayout>
  );
}

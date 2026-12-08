/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  History,
  Lock,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { PublicLayout } from '@/components/PublicLayout';
import { CreditBar, SafetyNotice, WhatsAppContactButton } from '@/components/HakkuBrand';
import { useApp } from '@/contexts/AppContext';
import { apiRequest } from '@/lib/api';

/* -------------------------------------------------------------------------- */
/*  1. SCHEMES CATALOGUE (/schemes)                                            */
/* -------------------------------------------------------------------------- */

export function SchemesCataloguePage() {
  const { language } = useApp();
  const [schemes, setSchemes] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (level) params.set('level', level);
    apiRequest<{ schemes: any[] }>(`/schemes?${params.toString()}`)
      .then((res) => setSchemes(res.schemes || []))
      .finally(() => setLoading(false));
  }, [q, level]);

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">Official Public Catalogue</p>
            <h1 className="text-3xl font-bold tracking-tight">Central & Karnataka Schemes</h1>
          </div>
          <Link
            to="/check"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold hover:bg-[var(--primary-hover)]"
          >
            <span>Check which ones fit me</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[var(--ink-3)]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search schemes (e.g. Gruha Lakshmi, PM-KISAN, pension, scholarship)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm"
            />
          </div>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            aria-label="Filter by government level"
            className="px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium"
          >
            <option value="">All levels (Central & Karnataka)</option>
            <option value="karnataka">Karnataka State</option>
            <option value="central">Central Government</option>
          </select>
        </div>

        {loading ? (
          <div className="p-8 text-center text-[var(--ink-2)]">Loading official scheme catalogue...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schemes.map((s) => (
              <Link
                key={s.slug}
                to={`/schemes/${s.slug}`}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 hover:border-[var(--primary)] transition-all shadow-[var(--shadow-sm)]"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--paper-2)] font-semibold uppercase tracking-wide text-[var(--ink-2)]">
                    {s.level === 'karnataka' ? 'Karnataka' : 'Central'} · {s.benefitType}
                  </span>
                  <span className="font-mono text-[var(--ink-3)]">
                    Checked {String(s.lastCheckedAt).slice(0, 10)}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[var(--ink)] group-hover:text-[var(--primary)]">
                  {s.names[language]}
                </h2>
                <p className="text-sm text-[var(--ink-2)] line-clamp-2">{s.summary[language]}</p>
                <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--likely)]">{s.valueModel?.displayLabel?.[language]}</span>
                  <span className="font-semibold text-[var(--primary)]">View rules & sources →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. SCHEME DETAIL (/schemes/:slug)                                          */
/* -------------------------------------------------------------------------- */

export function SchemeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    apiRequest<any>(`/schemes/${slug}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const downloadBlankPractice = async () => {
    if (!slug) return;
    const res = await fetch('/api/v1/documents/practice-form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ schemeSlug: slug }),
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hakku-practice-${slug}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {loading ? (
          <p className="text-[var(--ink-2)]">Loading scheme details...</p>
        ) : !data?.scheme ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center space-y-3">
            <h1 className="text-xl font-bold">Scheme not found</h1>
            <Link to="/schemes" className="text-sm font-semibold text-[var(--primary)] underline">
              Back to all schemes
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                <span>{data.scheme.level === 'karnataka' ? 'Government of Karnataka' : 'Government of India'}</span>
                <span>·</span>
                <span>{data.scheme.department}</span>
                <span>·</span>
                <span className="font-mono">Last checked {String(data.scheme.lastCheckedAt).slice(0, 10)}</span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight">{data.scheme.names[language]}</h1>
              <p className="text-base text-[var(--ink-2)]">{data.scheme.summary[language]}</p>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[var(--ink-3)] uppercase font-semibold">Stated benefit</p>
                <p className="text-xl font-bold text-[var(--likely)]">{data.scheme.valueModel.displayLabel[language]}</p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={downloadBlankPractice}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Practice form PDF
                </button>
                {data.scheme.howToApply.portalUrl && (
                  <a
                    href={data.scheme.howToApply.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-xs font-semibold"
                  >
                    Official portal <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            <SafetyNotice compact />

            {/* Plain-language eligibility clauses */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
              <h2 className="text-lg font-bold">Eligibility rules (plain language)</h2>
              <ul className="space-y-2 text-sm text-[var(--ink-2)]">
                {(data.currentVersion?.clauses || []).map((c: any) => (
                  <li key={c.id} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[var(--likely)] shrink-0 mt-0.5" />
                    <span>{c.plainText?.[language] || c.plainText?.en}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Official steps */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
              <h2 className="text-lg font-bold">How to apply officially</h2>
              <ol className="list-decimal list-inside space-y-2 text-sm text-[var(--ink-2)]">
                {(data.scheme.howToApply.steps?.[language] || []).map((step: string, i: number) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
              {data.scheme.howToApply.helpline && (
                <p className="text-xs font-mono text-[var(--ink-3)] pt-2">
                  Official Helpline: {data.scheme.howToApply.helpline}
                </p>
              )}
            </section>

            {/* Official sources */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--paper-2)] p-6 space-y-3">
              <h2 className="text-base font-bold">Verified official sources</h2>
              <ul className="space-y-2 text-sm">
                {(data.sources || []).map((src: any) => (
                  <li key={src.id} className="space-y-0.5">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[var(--primary)] underline inline-flex items-center gap-1"
                    >
                      {src.title} <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <p className="text-xs text-[var(--ink-2)]">{src.excerpt}</p>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </PublicLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. PUBLIC CHANGELOG (/changes)                                             */
/* -------------------------------------------------------------------------- */

export function ChangesPage() {
  const { language } = useApp();
  const [changes, setChanges] = useState<any[]>([]);

  useEffect(() => {
    apiRequest<{ changes: any[] }>('/changes')
      .then((res) => setChanges(res.changes || []))
      .catch(() => {});
  }, []);

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)] flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" /> Public Rule Changelog
          </p>
          <h1 className="text-3xl font-bold tracking-tight">Recent scheme rule updates</h1>
          <p className="text-sm text-[var(--ink-2)]">
            Every rule change on Hakku is reviewed by two independent people and tested against sample profiles before going live.
          </p>
        </div>

        <div className="space-y-3">
          {changes.map((c) => (
            <div key={c.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <Link to={`/schemes/${c.schemeSlug}`} className="font-bold text-base hover:text-[var(--primary)]">
                  {c.schemeNames?.[language] || c.schemeSlug}
                </Link>
                <p className="text-sm text-[var(--ink-2)]">{c.changeNote}</p>
              </div>
              <div className="text-right font-mono text-xs text-[var(--ink-3)]">
                <p>v{c.version}</p>
                <p>{c.publishedAt ? String(c.publishedAt).slice(0, 10) : 'Published'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. SAFETY, GUIDES, PRIVACY, TERMS                                          */
/* -------------------------------------------------------------------------- */

export function SafetyPage() {
  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Safety & Anti-Scam Guide</h1>
        <SafetyNotice />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              title: 'Never pay a middleman or tout',
              body: 'Applying on Seva Sindhu, PM-KISAN, National Scholarship Portal, or at Grama One / Nadakacheri is either free or has a small official receipted fee. Never pay unofficial agents.',
            },
            {
              title: 'Never share OTPs or full Aadhaar numbers',
              body: 'Hakku will never ask for your bank PIN, UPI PIN, OTP, or full 12-digit Aadhaar number. If you upload an ID card photo to check readability, we mask the first 8 digits in memory before saving.',
            },
            {
              title: 'Check the official domain (.gov.in / .nic.in)',
              body: 'Always check that the application website ends in .gov.in or .nic.in before entering personal details. Hakku links directly to verified official portals.',
            },
            {
              title: 'The department makes the final decision',
              body: 'Hakku gives an honest "Likely eligible" estimate based on published government rules, but final verification and disbursement are always done by the government department.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-2">
              <h2 className="font-bold text-base flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[var(--ask)]" />
                <span>{item.title}</span>
              </h2>
              <p className="text-sm text-[var(--ink-2)] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}

export function GuidesPage() {
  const [film, setFilm] = useState<any>(null);
  useEffect(() => {
    apiRequest<{ videos: any[] }>('/videos')
      .then((res) => setFilm(res.videos?.[0] || null))
      .catch(() => {});
  }, []);

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Guides & Product Film</h1>
          <p className="text-sm text-[var(--ink-2)]">
            Learn how citizens, field workers, and rural banks use Hakku safely.
          </p>
        </div>

        {film && (
          <div className="rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-black">
            <video controls poster={film.posterUrl || undefined} className="w-full aspect-video">
              <source src={film.mp4Url1080} type="video/mp4" />
              {film.mp4Url720 && <source src={film.mp4Url720} type="video/mp4" />}
              {film.captionsUrl && <track kind="captions" src={film.captionsUrl} srcLang="en" label="English" default />}
            </video>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: 'For Citizens', body: 'Start at /check, answer ~10 questions in Kannada, Hindi, or English, save your 30-day private link, and download a pre-filled practice copy.' },
            { title: 'For NGOs & Field Agents', body: 'Sign in to manage household caseloads, track application stages, run the WhatsApp simulator, and view privacy-preserving district reports.' },
            { title: 'For Rural Banks & Partners', body: 'Create a consent request, let the citizen approve on /consent/:token, and read only the explicitly consented eligibility matches.' },
          ].map((g) => (
            <div key={g.title} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-2">
              <h2 className="font-bold text-base">{g.title}</h2>
              <p className="text-sm text-[var(--ink-2)] leading-relaxed">{g.body}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--paper-2)] p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold">Questions about deploying Hakku?</h3>
            <CreditBar />
          </div>
          <WhatsAppContactButton variant="solid" />
        </div>
      </div>
    </PublicLayout>
  );
}

export function PrivacyPage() {
  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-5">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
          <Lock className="w-7 h-7 text-[var(--primary)]" /> Privacy & Data Protection
        </h1>
        <p className="text-sm text-[var(--ink-2)] leading-relaxed">
          Hakku is designed around data minimisation and citizen consent. Sensitive profile attributes (such as caste category, disability status, or widowhood) are encrypted at rest with AES-256-GCM and are never shared with any partner organisation unless you explicitly approve a consent link.
        </p>
        <ul className="list-disc list-inside space-y-2 text-sm text-[var(--ink-2)]">
          <li>Private results links expire automatically after 30 days and can be revoked anytime with one tap.</li>
          <li>Uploaded document photos are checked for readability; any 12-digit Aadhaar number has its first 8 digits masked in memory before storage and is automatically deleted after 90 days.</li>
          <li>NGO reports show counts only and suppress any group smaller than 10 people as “fewer than 10”.</li>
        </ul>
        <CreditBar />
      </div>
    </PublicLayout>
  );
}

export function TermsPage() {
  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-5">
        <h1 className="text-3xl font-bold tracking-tight">Terms of Use</h1>
        <SafetyNotice />
        <p className="text-sm text-[var(--ink-2)] leading-relaxed">
          Hakku provides free informational eligibility guidance based on publicly available Central and Karnataka government scheme notifications. Hakku does not guarantee approval, does not submit official government applications on your behalf, and never charges citizens.
        </p>
        <CreditBar />
      </div>
    </PublicLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. CITIZEN CONSENT PAGE (/consent/:token)                                  */
/* -------------------------------------------------------------------------- */

export function ConsentPage() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = () => {
    if (!token) return;
    setLoading(true);
    apiRequest<any>(`/consent/${token}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(load, [token]);

  const respond = async (decision: 'granted' | 'declined') => {
    if (!token) return;
    setBusy(true);
    await apiRequest(`/consent/${token}/respond`, {
      method: 'POST',
      body: JSON.stringify({ decision }),
    });
    load();
    setBusy(false);
  };

  const revoke = async () => {
    if (!token) return;
    setBusy(true);
    await apiRequest(`/consent/${token}/revoke`, { method: 'POST' });
    load();
    setBusy(false);
  };

  return (
    <PublicLayout>
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        {loading ? (
          <p className="text-center text-[var(--ink-2)]">Loading consent request...</p>
        ) : !data ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
            <h1 className="text-xl font-bold">Consent link not found</h1>
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-5 shadow-[var(--shadow-md)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              <ShieldCheck className="w-4 h-4" />
              <span>Citizen Consent Request</span>
            </div>

            <h1 className="text-2xl font-bold leading-snug">
              {data.partnerName} is asking to view your Hakku eligibility results
            </h1>

            <div className="rounded-xl bg-[var(--paper-2)] p-4 space-y-2 text-sm">
              <p><strong>Purpose:</strong> {data.purpose}</p>
              <p><strong>Included:</strong> Ranked scheme matches & basic profile fields</p>
              <p><strong>Sensitive fields (caste, disability, widowhood):</strong> {data.scope?.includeSensitive ? 'Requested' : 'NOT included'}</p>
              <p><strong>Current status:</strong> <span className="font-bold uppercase">{data.status}</span></p>
            </div>

            {data.status === 'pending' && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => respond('granted')}
                  className="py-3 px-4 rounded-xl bg-[var(--likely)] text-white font-semibold text-sm cursor-pointer"
                >
                  Allow sharing
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => respond('declined')}
                  className="py-3 px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] font-semibold text-sm cursor-pointer"
                >
                  Decline
                </button>
              </div>
            )}

            {data.status === 'granted' && (
              <div className="space-y-3">
                <p className="text-sm text-[var(--likely)] font-semibold">
                  You allowed {data.partnerName} to view your matches. You can stop sharing anytime:
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={revoke}
                  className="w-full py-2.5 px-4 rounded-xl border border-[var(--border-strong)] text-sm font-semibold hover:bg-[var(--paper-2)] cursor-pointer"
                >
                  Revoke access now
                </button>
              </div>
            )}

            <div className="pt-4 border-t border-[var(--border)]">
              <CreditBar />
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

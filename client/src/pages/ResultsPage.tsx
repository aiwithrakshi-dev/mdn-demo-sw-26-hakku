/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  MessageSquareText,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { PublicLayout } from '@/components/PublicLayout';
import { CreditBar, MatchBadge, SafetyNotice } from '@/components/HakkuBrand';
import { useApp } from '@/contexts/AppContext';
import { apiRequest, formatInr } from '@/lib/api';

interface RankedItem {
  scheme: {
    id: number;
    slug: string;
    names: { en: string; kn: string; hi: string };
    level: 'central' | 'karnataka';
    department: string;
    benefitType: string;
    valueModel: {
      statedAmountInr?: number | null;
      displayLabel: { en: string; kn: string; hi: string };
    };
    lastCheckedAt: string;
    howToApply: {
      portalUrl?: string;
      portalName?: string;
      office?: string;
      helpline?: string;
      steps: { en: string[]; kn: string[]; hi: string[] };
    };
    documents: string[];
  };
  match: {
    status: 'likely_eligible' | 'need_more_info' | 'not_eligible';
    estimatedYearlyValueInr: number | null;
    passedClauses: Array<{ id: string; plainText: { en: string; kn: string; hi: string } }>;
    failedClauses: Array<{ id: string; plainText: { en: string; kn: string; hi: string } }>;
    missingFields: string[];
  };
}

interface ResultsPayload {
  profileId: number;
  answers: Record<string, unknown>;
  rulesStale: boolean;
  resultLinkToken: string;
  expiresAt: string;
  groups: {
    likely_eligible: RankedItem[];
    need_more_info: RankedItem[];
    not_eligible: RankedItem[];
  };
  checklist: Array<{
    code: string;
    names: { en: string; kn: string; hi: string };
    whereToGet: { en: string; kn: string; hi: string };
    typicalValidity: string;
  }>;
}

export function ResultsPage() {
  const { token } = useParams<{ token: string }>();
  const { language } = useApp();

  const [data, setData] = useState<ResultsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [revoked, setRevoked] = useState(false);

  // Grounded Q&A state
  const [askSlug, setAskSlug] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [qaLoading, setQaLoading] = useState(false);
  const [qaAnswer, setQaAnswer] = useState<{ answer: string; sourceUrl: string; sourceTitle: string; lastCheckedAt: string } | null>(null);

  // OCR document check state
  const [docUploadStatus, setDocUploadStatus] = useState<Record<string, { summary: string; aadhaarMasked: boolean }>>({});
  const [uploadingCode, setUploadingCode] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    apiRequest<ResultsPayload>(`/results/${token}`)
      .then((res) => setData(res))
      .catch((e) => setError(e?.message || 'This results link could not be found.'))
      .finally(() => setLoading(false));
  }, [token]);

  const copyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const revokeLink = async () => {
    if (!token) return;
    await apiRequest(`/results/${token}/revoke`, { method: 'POST' });
    setRevoked(true);
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!askSlug || !question.trim()) return;
    setQaLoading(true);
    setQaAnswer(null);
    try {
      const res = await apiRequest<{ answer: string; sourceUrl: string; sourceTitle: string; lastCheckedAt: string }>('/results/ask-scheme', {
        method: 'POST',
        body: JSON.stringify({ schemeSlug: askSlug, question: question.trim(), language }),
      });
      setQaAnswer(res);
    } catch {
      setQaAnswer({
        answer: 'Could not reach the assistant right now. Please check the official portal link on the scheme card.',
        sourceUrl: 'https://www.myscheme.gov.in/',
        sourceTitle: 'myScheme Official Portal',
        lastCheckedAt: new Date().toISOString().slice(0, 10),
      });
    } finally {
      setQaLoading(false);
    }
  };

  const handleDocUpload = async (docTypeCode: string, file: File) => {
    if (!data) return;
    setUploadingCode(docTypeCode);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('docTypeCode', docTypeCode);
      fd.append('profileId', String(data.profileId));
      const res = await apiRequest<{ aadhaarMasked: boolean; checkResult: { summary: string } }>('/documents/upload', {
        method: 'POST',
        body: fd,
      });
      setDocUploadStatus((prev) => ({
        ...prev,
        [docTypeCode]: { summary: res.checkResult.summary, aadhaarMasked: res.aadhaarMasked },
      }));
    } catch {
      setDocUploadStatus((prev) => ({
        ...prev,
        [docTypeCode]: { summary: 'Upload failed. Please try a clearer JPEG or PNG photo.', aadhaarMasked: false },
      }));
    } finally {
      setUploadingCode(null);
    }
  };

  const downloadPracticeForm = async (schemeSlug: string) => {
    if (!data) return;
    const res = await fetch('/api/v1/documents/practice-form', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ schemeSlug, profileId: data.profileId }),
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hakku-practice-${schemeSlug}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (revoked) {
    return (
      <PublicLayout>
        <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold">Private results link revoked</h1>
          <p className="text-sm text-[var(--ink-2)]">This link can no longer be opened by anyone.</p>
          <Link to="/check" className="inline-block px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold">
            Start a new free check
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {loading ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-[var(--ink-2)]">
            Checking Central and Karnataka schemes against official rules...
          </div>
        ) : error || !data ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center space-y-4">
            <h1 className="text-xl font-bold">{error || 'Results link unavailable'}</h1>
            <Link to="/check" className="inline-block px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold">
              Start a new check
            </Link>
          </div>
        ) : (
          <>
            {/* Header & Private Link Controls */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                  Private Results · Valid for 30 days
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {data.groups.likely_eligible.length} likely eligible schemes found
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-semibold hover:border-[var(--primary)] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Link copied!' : 'Copy private link'}</span>
                </button>
                <button
                  type="button"
                  onClick={revokeLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Revoke link</span>
                </button>
              </div>
            </div>

            <SafetyNotice />

            {/* Group 1: Likely Eligible */}
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[var(--ink)]">
                Likely eligible ({data.groups.likely_eligible.length})
              </h2>
              {data.groups.likely_eligible.length === 0 ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--ink-2)]">
                  No full matches yet based on your answers. Check the “Need more info” list below or browse all schemes.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {data.groups.likely_eligible.map((item) => (
                    <article
                      key={item.scheme.slug}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4 shadow-[var(--shadow-sm)]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <MatchBadge status="likely_eligible" />
                            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-3)]">
                              {item.scheme.level === 'karnataka' ? 'Karnataka' : 'Central'} · {item.scheme.department}
                            </span>
                          </div>
                          <h3 className="text-lg sm:text-xl font-bold text-[var(--ink)]">
                            <Link to={`/schemes/${item.scheme.slug}`} className="hover:text-[var(--primary)]">
                              {item.scheme.names[language]}
                            </Link>
                          </h3>
                        </div>

                        <div className="text-right">
                          <p className="text-base font-bold text-[var(--likely)]">
                            {item.scheme.valueModel.displayLabel[language]}
                          </p>
                          <p className="text-[11px] font-mono text-[var(--ink-3)]">
                            Checked {item.scheme.lastCheckedAt}
                          </p>
                        </div>
                      </div>

                      {/* Why you may qualify */}
                      {item.match.passedClauses.length > 0 && (
                        <ul className="space-y-1 text-sm text-[var(--ink-2)]">
                          {item.match.passedClauses.slice(0, 3).map((c) => (
                            <li key={c.id} className="flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-[var(--likely)] shrink-0 mt-0.5" />
                              <span>{c.plainText[language]}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--border)]">
                        <button
                          type="button"
                          onClick={() => downloadPracticeForm(item.scheme.slug)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-ink)] text-xs font-semibold hover:bg-[var(--primary-hover)] cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Practice form PDF</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setAskSlug(item.scheme.slug);
                            setQaAnswer(null);
                            setQuestion('');
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--paper)] text-xs font-semibold hover:border-[var(--primary)] cursor-pointer"
                        >
                          <MessageSquareText className="w-3.5 h-3.5 text-[var(--primary)]" />
                          <span>Ask about this scheme</span>
                        </button>

                        {item.scheme.howToApply.portalUrl && (
                          <a
                            href={item.scheme.howToApply.portalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--primary)]"
                          >
                            <span>Official portal</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>

                      {/* Inline Grounded Q&A drawer */}
                      {askSlug === item.scheme.slug && (
                        <div className="rounded-xl bg-[var(--paper-2)] border border-[var(--border)] p-4 space-y-3">
                          <p className="text-xs font-semibold text-[var(--ink)]">
                            Ask a plain question about {item.scheme.names[language]} (answers only from official source)
                          </p>
                          <form onSubmit={handleAsk} className="flex gap-2">
                            <input
                              type="text"
                              value={question}
                              onChange={(e) => setQuestion(e.target.value)}
                              placeholder="e.g. Which documents do I need? How do I apply?"
                              className="flex-1 px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-sm"
                            />
                            <button
                              type="submit"
                              disabled={qaLoading || !question.trim()}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--primary)] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{qaLoading ? 'Checking...' : 'Ask'}</span>
                            </button>
                          </form>
                          {qaAnswer && (
                            <div className="rounded-lg bg-[var(--surface)] border border-[var(--border)] p-3 text-sm space-y-1.5">
                              <p className="text-[var(--ink)] leading-relaxed">{qaAnswer.answer}</p>
                              <p className="text-xs text-[var(--ink-3)]">
                                Official source:{' '}
                                <a href={qaAnswer.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--primary)] underline">
                                  {qaAnswer.sourceTitle}
                                </a>{' '}
                                (checked {qaAnswer.lastCheckedAt})
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Merged Document Checklist with OCR & Aadhaar Masking */}
            {data.checklist.length > 0 && (
              <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4 shadow-[var(--shadow-sm)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[var(--primary)]" />
                      <span>Merged Document Checklist (Check readability & auto-mask Aadhaar)</span>
                    </h2>
                    <p className="text-xs text-[var(--ink-2)] mt-0.5">
                      Optional photo check: first 8 Aadhaar digits are permanently masked in memory before storage.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.checklist.map((doc) => {
                    const status = docUploadStatus[doc.code];
                    return (
                      <div key={doc.code} className="rounded-xl border border-[var(--border)] bg-[var(--paper)] p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-sm text-[var(--ink)]">{doc.names[language]}</p>
                            <p className="text-xs text-[var(--ink-2)]">Where to get: {doc.whereToGet[language]}</p>
                          </div>
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-semibold hover:border-[var(--primary)] cursor-pointer shrink-0">
                            <Upload className="w-3.5 h-3.5 text-[var(--primary)]" />
                            <span>{uploadingCode === doc.code ? 'Checking...' : 'Check photo'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleDocUpload(doc.code, f);
                              }}
                            />
                          </label>
                        </div>

                        {status && (
                          <div className="rounded-lg bg-[var(--likely-soft)] text-[var(--likely)] px-3 py-2 text-xs flex items-start gap-2">
                            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{status.summary}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Group 2: Need More Info */}
            {data.groups.need_more_info.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-bold text-[var(--ink)]">
                  Need more info ({data.groups.need_more_info.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.groups.need_more_info.map((item) => (
                    <div key={item.scheme.slug} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <MatchBadge status="need_more_info" />
                        <span className="text-xs text-[var(--ink-3)]">{formatInr(item.match.estimatedYearlyValueInr)}</span>
                      </div>
                      <h3 className="font-bold text-sm">
                        <Link to={`/schemes/${item.scheme.slug}`} className="hover:text-[var(--primary)]">
                          {item.scheme.names[language]}
                        </Link>
                      </h3>
                      <p className="text-xs text-[var(--ink-2)]">
                        Missing details: {item.match.missingFields.join(', ').replace(/_/g, ' ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Group 3: Not Eligible (calm neutral ink — never red) */}
            {data.groups.not_eligible.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-bold text-[var(--ink-2)]">
                  Not eligible ({data.groups.not_eligible.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.groups.not_eligible.map((item) => (
                    <div key={item.scheme.slug} className="rounded-xl border border-[var(--border)] bg-[var(--paper-2)] p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <MatchBadge status="not_eligible" />
                        <span className="text-xs text-[var(--ink-3)]">{item.scheme.level}</span>
                      </div>
                      <h3 className="font-semibold text-sm text-[var(--ink)]">{item.scheme.names[language]}</h3>
                      {item.match.failedClauses[0] && (
                        <p className="text-xs text-[var(--ink-2)]">
                          Rule not met: {item.match.failedClauses[0].plainText[language]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="pt-4 border-t border-[var(--border)] flex justify-between items-center flex-wrap gap-3">
              <CreditBar />
              <Link to="/check" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                Start a fresh check for another family member →
              </Link>
            </div>
          </>
        )}
      </div>
    </PublicLayout>
  );
}

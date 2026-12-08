/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, Mic, MicOff, Sparkles } from 'lucide-react';
import type { QuestionDef } from '@shared/profile';
import { KARNATAKA_DISTRICTS } from '@shared/profile';
import { PublicLayout } from '@/components/PublicLayout';
import { SafetyNotice } from '@/components/HakkuBrand';
import { useApp } from '@/contexts/AppContext';
import { apiRequest } from '@/lib/api';

interface CheckStepResponse {
  sessionToken: string;
  profileId?: number;
  answers: Record<string, unknown>;
  skippedFields?: string[];
  question: QuestionDef | null;
  done: boolean;
  answeredCount: number;
  estimatedRemaining: number;
  likelyCount: number;
}

export function CheckPage() {
  const { language } = useApp();
  const navigate = useNavigate();

  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [step, setStep] = useState<CheckStepResponse | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [numberVal, setNumberVal] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Voice answer state
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<any>(null);

  const startSession = async (preset?: Record<string, unknown>) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<CheckStepResponse>('/check/start', {
        method: 'POST',
        body: JSON.stringify({ language, presetAnswers: preset }),
      });
      setSessionToken(data.sessionToken);
      setStep(data);
      setHistory([]);
      setNumberVal('');
    } catch (e: any) {
      setError(e?.message || 'Could not start check. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    startSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finishAndOpenResults = async (token: string) => {
    setSubmitting(true);
    try {
      const res = await apiRequest<{ resultLinkToken: string }>(`/check/${token}/results`);
      navigate(`/r/${res.resultLinkToken}`);
    } catch (e: any) {
      setError(e?.message || 'Could not compute results.');
      setSubmitting(false);
    }
  };

  const submitAnswer = async (field: string, value: unknown, skip = false) => {
    if (!sessionToken) return;
    setSubmitting(true);
    setError(null);
    setTranscript('');
    try {
      const data = await apiRequest<CheckStepResponse>('/check/answer', {
        method: 'POST',
        body: JSON.stringify({ sessionToken, field, value, skip, language }),
      });
      setHistory((prev) => [...prev, field]);
      setNumberVal('');
      if (data.done || !data.question) {
        await finishAndOpenResults(sessionToken);
      } else {
        setStep(data);
        setSubmitting(false);
      }
    } catch (e: any) {
      setError(e?.message || 'Could not save your answer.');
      setSubmitting(false);
    }
  };

  const handleGoBack = async () => {
    if (!sessionToken || history.length === 0) return;
    const prevField = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    await submitAnswer(prevField, undefined, true);
  };

  const toggleVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Voice recognition is not supported in this browser. Please tap an option below.');
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => {
      setListening(false);
      setError('Could not hear clearly. Please try again or tap an option.');
    };
    rec.onresult = (evt: any) => {
      const text = evt.results?.[0]?.[0]?.transcript || '';
      setTranscript(text);
      if (step?.question?.kind === 'number') {
        const digits = text.replace(/\D/g, '');
        if (digits) setNumberVal(digits);
      }
    };
    recognitionRef.current = rec;
    rec.start();
  };

  const q = step?.question;
  const totalSteps = Math.max(1, (step?.answeredCount || 0) + (step?.estimatedRemaining || 1));
  const progressPct = Math.min(95, Math.round(((step?.answeredCount || 0) / totalSteps) * 100));

  return (
    <PublicLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">Free Eligibility Check</p>
            <h1 className="text-2xl font-bold tracking-tight">Answer a few quick questions</h1>
          </div>
          {step && (
            <div className="text-right">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--likely-soft)] text-[var(--likely)] text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {step.likelyCount} likely matches so far
              </span>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[var(--ink-2)]">
            <span>Question {(step?.answeredCount || 0) + 1}</span>
            <span>About {step?.estimatedRemaining ?? 8} left</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--paper-2)] overflow-hidden">
            <div
              className="h-full bg-[var(--primary)] transition-all duration-300"
              style={{ width: `${Math.max(8, progressPct)}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-[var(--ask)]/40 bg-[var(--ask-soft)] px-4 py-3 text-sm text-[var(--ask)]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-[var(--ink-2)]">
            Preparing your questions...
          </div>
        ) : q ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-6 shadow-[var(--shadow-md)]">
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold leading-snug text-[var(--ink)]">{q.prompt[language]}</h2>
            </div>

            {/* Voice input bar */}
            <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-[var(--paper-2)] border border-[var(--border)]">
              <button
                type="button"
                onClick={toggleVoice}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  listening
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--surface)] text-[var(--ink)] border border-[var(--border-strong)] hover:border-[var(--primary)]'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-[var(--primary)]" />}
                <span>{listening ? 'Listening... tap to stop' : 'Speak your answer'}</span>
              </button>
              {transcript ? (
                <span className="text-xs text-[var(--ink)]">
                  Heard: <strong>“{transcript}”</strong> — tap the matching option below to confirm.
                </span>
              ) : (
                <span className="text-xs text-[var(--ink-3)]">Works in Kannada, Hindi, and English.</span>
              )}
            </div>

            {/* Input controls */}
            {q.kind === 'boolean' && (
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: language === 'kn' ? 'ಹೌದು (Yes)' : language === 'hi' ? 'हाँ (Yes)' : 'Yes', val: true },
                  { label: language === 'kn' ? 'ಇಲ್ಲ (No)' : language === 'hi' ? 'नहीं (No)' : 'No', val: false },
                ].map((opt) => (
                  <button
                    key={String(opt.val)}
                    type="button"
                    disabled={submitting}
                    onClick={() => submitAnswer(q.field, opt.val)}
                    className="py-4 px-5 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] hover:border-[var(--primary)] hover:bg-[var(--primary-soft)] text-base font-semibold text-[var(--ink)] transition-all cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {q.kind === 'select' && q.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => (
                  <button
                    key={String(opt.value)}
                    type="button"
                    disabled={submitting}
                    onClick={() => submitAnswer(q.field, opt.value)}
                    className="text-left py-3.5 px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] hover:border-[var(--primary)] hover:bg-[var(--primary-soft)] text-sm font-semibold text-[var(--ink)] transition-all cursor-pointer"
                  >
                    {opt.label[language]}
                  </button>
                ))}
              </div>
            )}

            {q.kind === 'district' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
                {KARNATAKA_DISTRICTS.map((dist) => (
                  <button
                    key={dist}
                    type="button"
                    disabled={submitting}
                    onClick={() => submitAnswer(q.field, dist)}
                    className="text-left py-2.5 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] hover:border-[var(--primary)] hover:bg-[var(--primary-soft)] text-xs font-semibold text-[var(--ink)] transition-all cursor-pointer"
                  >
                    {dist}
                  </button>
                ))}
              </div>
            )}

            {q.kind === 'number' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsed = Number(numberVal);
                  if (!Number.isNaN(parsed) && numberVal.trim() !== '') {
                    submitAnswer(q.field, parsed);
                  }
                }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <input
                  type="number"
                  inputMode="numeric"
                  value={numberVal}
                  onChange={(e) => setNumberVal(e.target.value)}
                  placeholder={q.field === 'age' ? 'e.g. 34' : 'e.g. 120000'}
                  className="flex-1 px-4 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-base font-medium focus:outline-none focus:border-[var(--primary)]"
                />
                <button
                  type="submit"
                  disabled={submitting || !numberVal.trim()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[var(--primary)] text-[var(--primary-ink)] font-semibold hover:bg-[var(--primary-hover)] disabled:opacity-50 cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Footer controls: Go back, I don't know, See results now */}
            <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={history.length === 0 || submitting}
                onClick={handleGoBack}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-2)] hover:text-[var(--ink)] disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Go back
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => submitAnswer(q.field, undefined, true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--paper-2)] cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>I don’t know</span>
                </button>

                {sessionToken && (step?.answeredCount || 0) >= 3 && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => finishAndOpenResults(sessionToken)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--likely)] text-white text-xs font-semibold hover:opacity-95 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>See results now</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : null}

        <SafetyNotice compact />
      </div>
    </PublicLayout>
  );
}

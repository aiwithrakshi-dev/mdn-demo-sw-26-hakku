/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  Film,
  Languages,
  Lock,
  Play,
  ShieldAlert,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { PublicLayout } from '@/components/PublicLayout';
import { LaneOfDoors3D } from '@/components/LaneOfDoors3D';
import { CreditBar, SafetyNotice, WhatsAppContactButton } from '@/components/HakkuBrand';
import { useApp } from '@/contexts/AppContext';
import { apiRequest } from '@/lib/api';

interface VideoRecord {
  id: number;
  slug: string;
  title: string;
  durationSeconds: number;
  mp4Url1080: string;
  mp4Url720: string | null;
  posterUrl: string;
  captionsUrl: string | null;
  transcript: string | null;
}

export function LandingPage() {
  const { language } = useApp();
  const [film, setFilm] = useState<VideoRecord | null>(null);

  useEffect(() => {
    apiRequest<{ videos: VideoRecord[] }>('/videos')
      .then((res) => {
        if (res.videos && res.videos.length > 0) setFilm(res.videos[0]);
      })
      .catch(() => {});
  }, []);

  const heroTitle = {
    en: 'Find the government schemes your family may qualify for — in your language.',
    kn: 'ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ ಸಿಗಬಹುದಾದ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ತಿಳಿಯಿರಿ.',
    hi: 'अपने परिवार के लिए संभावित सरकारी योजनाओं को अपनी भाषा में जानें।',
  }[language];

  const heroSub = {
    en: 'Answer about 10 plain questions by voice or tap. Get ranked Central and Karnataka matches with official sources, document checks, and a free practice form.',
    kn: 'ಧ್ವನಿ ಅಥವಾ ಟ್ಯಾಪ್ ಮೂಲಕ ಸುಮಾರು 10 ಸರಳ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ. ಅಧಿಕೃತ ಮೂಲಗಳೊಂದಿಗೆ ಕೇಂದ್ರ ಮತ್ತು ಕರ್ನಾಟಕದ ಯೋಜನೆಗಳು, ದಾಖಲೆ ಪರಿಶೀಲನೆ ಮತ್ತು ಉಚಿತ ಅಭ್ಯಾಸ ಫಾರ್ಮ್ ಪಡೆಯಿರಿ.',
    hi: 'आवाज़ या टैप से लगभग 10 आसान सवालों के जवाब दें। आधिकारिक स्रोतों के साथ केंद्र और कर्नाटक की योजनाएं, दस्तावेज़ जाँच और मुफ़्त अभ्यास फ़ॉर्म पाएं।',
  }[language];

  return (
    <PublicLayout>
      {/* BAND 1: HERO (Section 12.1) */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--paper)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-semibold">
              <Languages className="w-3.5 h-3.5" />
              <span>Free · ಕನ್ನಡ · हिन्दी · English · Central & Karnataka</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight leading-[1.14] text-[var(--ink)]">
              {heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-[var(--ink-2)] max-w-2xl leading-relaxed">
              {heroSub}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/check"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[var(--primary)] text-[var(--primary-ink)] font-semibold text-base shadow-[var(--shadow-sm)] hover:bg-[var(--primary-hover)] transition-all"
              >
                <span>Check my schemes (Free)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#film"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] font-semibold text-base hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Watch 2-minute tour</span>
              </a>
            </div>

            <SafetyNotice compact />
          </div>

          <div className="lg:col-span-5">
            <LaneOfDoors3D />
          </div>
        </div>
      </section>

      {/* BAND 2: NARRATED PRODUCT FILM — DIRECTLY AFTER HERO WITH NOTHING IN BETWEEN (Section 13.6) */}
      <section id="film" className="border-b border-[var(--border)] bg-[var(--paper-2)] scroll-mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                <Film className="w-3.5 h-3.5" />
                <span>Product Tour · Narrated Walkthrough</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
                See how Hakku guides a family from question to official application
              </h2>
            </div>
            <CreditBar compact />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-[#141114] shadow-[var(--shadow-lg)]">
              {film ? (
                <video
                  controls
                  preload="metadata"
                  poster={film.posterUrl || undefined}
                  className="w-full aspect-video bg-black"
                >
                  <source src={film.mp4Url1080} type="video/mp4" />
                  {film.mp4Url720 && <source src={film.mp4Url720} type="video/mp4" />}
                  {film.captionsUrl && <track kind="captions" src={film.captionsUrl} srcLang="en" label="English captions" default />}
                  Your browser does not support HTML5 video.
                </video>
              ) : (
                <div className="aspect-video flex flex-col items-center justify-center p-8 text-center text-[#F7F3EE] space-y-3">
                  <Play className="w-12 h-12 text-[#F08AA6]" />
                  <p className="text-lg font-semibold">Hakku Product Tour (100–130s Narrated Film)</p>
                  <p className="text-sm text-[#BFB7BD] max-w-md">
                    Narrated tour covering the 10-question trilingual check, ranked official matches, Aadhaar-masked document check, WhatsApp simulator, NGO desk, and consent-first Partner API.
                  </p>
                  <Link
                    to="/check"
                    className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8E2C48] text-white text-sm font-semibold"
                  >
                    Try the interactive check now <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4 shadow-[var(--shadow-sm)]">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm uppercase tracking-wider text-[var(--ink-2)]">Chapters in this tour</h3>
                <span className="text-xs font-mono text-[var(--primary)]">
                  {film ? `${Math.floor(film.durationSeconds / 60)}:${String(film.durationSeconds % 60).padStart(2, '0')}` : '2:00'}
                </span>
              </div>
              <ol className="space-y-2 text-sm text-[var(--ink-2)]">
                {(
                  [
                    { time: 0, title: '1. Opening — Your right, in your language' },
                    { time: 14, title: '2. Citizen check — Voice & 10 plain questions' },
                    { time: 30, title: '3. Ranked results & official sources' },
                    { time: 46, title: '4. Document OCR & automatic Aadhaar masking' },
                    { time: 62, title: '5. Practice form PDF & official portal steps' },
                    { time: 76, title: '6. WhatsApp simulator & NGO caseload desk' },
                    { time: 92, title: '7. Consent-first Partner API & two-person review' },
                    { time: 108, title: '8. Free forever · mydesignnexus' },
                  ]
                ).map((ch, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2 py-1 border-b border-[var(--border)]/60 last:border-0">
                    <span className="truncate">{ch.title}</span>
                    <span className="font-mono text-xs text-[var(--ink-3)] shrink-0">
                      {Math.floor(ch.time / 60)}:{String(ch.time % 60).padStart(2, '0')}
                    </span>
                  </li>
                ))}
              </ol>
              <Link
                to="/guides"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline"
              >
                View all guides & transcripts <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 3: HOW IT WORKS (3-STEP STORY) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">How Hakku helps</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Three calm steps from questions to application</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: <Volume2 className="w-5 h-5 text-[var(--primary)]" />,
              step: 'Step 01',
              title: 'Answer about 10 plain questions',
              desc: 'Tap or speak in Kannada, Hindi, or English. Skip any question with "I don’t know" — Hakku only asks what actually changes your matches.',
            },
            {
              icon: <CheckCircle2 className="w-5 h-5 text-[var(--likely)]" />,
              step: 'Step 02',
              title: 'See ranked "Likely eligible" matches',
              desc: 'Every scheme shows why you may qualify, the exact official government source, and when our team last verified the rule.',
            },
            {
              icon: <FileCheck2 className="w-5 h-5 text-[var(--ask)]" />,
              step: 'Step 03',
              title: 'Prepare documents & practice form',
              desc: 'Check a photo of your documents (first 8 Aadhaar digits are masked in memory), download a pre-filled practice copy, and apply on the official portal.',
            },
          ].map((card) => (
            <div
              key={card.step}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3 shadow-[var(--shadow-sm)]"
            >
              <div className="flex items-center justify-between">
                <span className="p-2.5 rounded-xl bg-[var(--paper-2)]">{card.icon}</span>
                <span className="font-mono text-xs text-[var(--ink-3)]">{card.step}</span>
              </div>
              <h3 className="text-lg font-bold text-[var(--ink)]">{card.title}</h3>
              <p className="text-sm text-[var(--ink-2)] leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BAND 4: SAFETY & PRIVACY PROMISE */}
      <section className="border-y border-[var(--border)] bg-[var(--paper-2)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              <Lock className="w-3.5 h-3.5" />
              <span>Built for citizen safety</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              No middlemen. No full Aadhaar numbers. No hidden sharing.
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed">
              Hakku never charges citizens, never submits forms on your behalf, and never asks for an OTP or a full 12-digit Aadhaar number. If you upload an ID card photo, the first 8 digits are blacked out in memory before storage.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/safety"
                className="px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] text-sm font-semibold hover:border-[var(--primary)]"
              >
                Read our safety & anti-scam guide
              </Link>
              <Link
                to="/privacy"
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--primary)] hover:underline"
              >
                How your data is protected
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: '100% Free for Citizens', body: 'Government portals like Seva Sindhu and PM-KISAN do not require touts.' },
              { title: 'Aadhaar Masked in Memory', body: 'First 8 digits are permanently redacted with sharp before any file is stored.' },
              { title: 'Two-Person Rule Review', body: 'No scheme rule goes live without an independent second reviewer and passing test profiles.' },
              { title: 'Consent-First Partner API', body: 'Banks and NGOs cannot read a single match unless you explicitly tap Allow.' },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-1.5">
                <h3 className="font-bold text-sm text-[var(--ink)]">{item.title}</h3>
                <p className="text-xs text-[var(--ink-2)] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 5: FOR NGOS, GRAMA ONE & PARTNERS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--likely)]">
            <Building2 className="w-3.5 h-3.5" />
            <span>For NGOs, Field Workers & Rural Banks</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            One caseload desk for field teams — with strict organisation isolation
          </h2>
          <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed">
            Help dozens of families per day with assisted checks, document readiness, application stage tracking, follow-up reminders, an interactive WhatsApp simulator, and privacy-preserving district reports (minimum group size 10).
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] text-sm font-semibold hover:opacity-90"
            >
              Sign in to demo NGO / Partner console <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/schemes"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-semibold hover:border-[var(--primary)]"
            >
              Browse official scheme catalogue
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
            <Sparkles className="w-4 h-4 text-[var(--primary)]" />
            <span>Need help or a custom deployment?</span>
          </div>
          <p className="text-sm text-[var(--ink-2)] leading-relaxed">
            Talk directly with the team behind Hakku on WhatsApp for NGO onboarding, Kannada/Hindi rule packs, or partner API access.
          </p>
          <WhatsAppContactButton variant="solid" size="md" className="w-full justify-center" />
          <div className="pt-2 border-t border-[var(--border)]">
            <CreditBar />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

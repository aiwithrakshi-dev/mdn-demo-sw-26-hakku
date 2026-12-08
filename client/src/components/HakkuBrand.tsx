/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React from 'react';
import { MessageCircle, Moon, ShieldCheck, Sun } from 'lucide-react';
import { APP_NAME_LOCALIZED, CREDIT } from '@shared/credits';
import type { Language } from '@shared/profile';
import { useApp } from '@/contexts/AppContext';

export function DoorLogo({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="3" width="24" height="26" rx="4" stroke="currentColor" strokeWidth="2.2" />
      <path d="M10 29V7.5L21 5.5V27.5" fill="var(--primary)" fillOpacity="0.16" />
      <path d="M10 29V7.5L21 5.5V29" stroke="var(--primary)" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="18" cy="17.5" r="1.4" fill="var(--primary)" />
    </svg>
  );
}

export function BrandLockup({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <DoorLogo size={compact ? 24 : 28} className="text-[var(--ink)]" />
      <span className="flex flex-col leading-none">
        <span className="text-[1.1rem] font-bold tracking-tight text-[var(--ink)]">
          {APP_NAME_LOCALIZED.en}
          {!compact && (
            <span className="ml-1.5 text-[0.82rem] font-medium text-[var(--ink-2)]">
              {APP_NAME_LOCALIZED.kn} · {APP_NAME_LOCALIZED.hi}
            </span>
          )}
        </span>
      </span>
    </span>
  );
}

export function CreditBar({ compact = false, className = '' }: { compact?: boolean; className?: string }) {
  return (
    <div
      className={`text-[13px] text-[var(--ink-2)] flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}
      data-credit="mydesignnexus"
    >
      <span>
        {compact ? 'Design & developed by ' : 'Design & developed by '}
        <a
          href={CREDIT.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[var(--primary)] underline underline-offset-4 hover:opacity-85"
        >
          {CREDIT.name}
        </a>
        {!compact && (
          <span className="ml-1.5 text-[var(--ink-3)]">— {CREDIT.url}</span>
        )}
      </span>
      <span className="sr-only">{CREDIT.watermark}</span>
    </div>
  );
}

export function WhatsAppContactButton({
  variant = 'outline',
  size = 'sm',
  className = '',
}: {
  variant?: 'solid' | 'outline';
  size?: 'sm' | 'md';
  className?: string;
}) {
  const base =
    variant === 'solid'
      ? 'bg-[var(--likely)] text-white hover:opacity-95 border border-transparent'
      : 'bg-[var(--surface)] text-[var(--ink)] border border-[var(--border-strong)] hover:border-[var(--likely)] hover:text-[var(--likely)]';
  const pad = size === 'md' ? 'px-4 py-2.5 text-sm' : 'px-3 py-1.5 text-xs';

  return (
    <a
      href={CREDIT.contact.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={CREDIT.contact.ariaLabel}
      className={`inline-flex items-center gap-2 rounded-full font-semibold transition-all duration-150 ${base} ${pad} ${className}`}
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span>WhatsApp {CREDIT.contact.whatsapp}</span>
    </a>
  );
}

export function SafetyNotice({ compact = false }: { compact?: boolean }) {
  const { language } = useApp();
  const copy: Record<Language, string> = {
    en: 'Hakku is free and is not a government service. Every match says "Likely eligible" and cites its official source. The department makes the final decision. Never pay anyone to apply.',
    kn: 'ಹಕ್ಕು ಉಚಿತವಾಗಿದೆ ಮತ್ತು ಇದು ಸರ್ಕಾರಿ ಸೇವೆಯಲ್ಲ. ಪ್ರತಿಯೊಂದು ಫಲಿತಾಂಶವು ಅಧಿಕೃತ ಮೂಲವನ್ನು ತೋರಿಸುತ್ತದೆ. ಅಂತಿಮ ನಿರ್ಧಾರವನ್ನು ಇಲಾಖೆಯು ತೆಗೆದುಕೊಳ್ಳುತ್ತದೆ. ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಯಾರಿಗೂ ಹಣ ಪಾವತಿಸಬೇಡಿ.',
    hi: 'हक़ निःशुल्क है और कोई सरकारी सेवा नहीं है। हर परिणाम आधिकारिक स्रोत दिखाता है। अंतिम निर्णय विभाग द्वारा किया जाता है। आवेदन के लिए किसी को पैसे न दें।',
  };

  return (
    <div
      role="note"
      className={`rounded-xl border border-[var(--border)] bg-[var(--paper-2)] text-[var(--ink-2)] flex items-start gap-2.5 ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-3 text-sm'
      }`}
    >
      <ShieldCheck className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
      <p className="leading-relaxed">{copy[language]}</p>
    </div>
  );
}

export function LanguageSwitch() {
  const { language, setLanguage } = useApp();
  const langs: Array<{ code: Language; label: string }> = [
    { code: 'en', label: 'EN' },
    { code: 'kn', label: 'ಕನ್ನಡ' },
    { code: 'hi', label: 'हिन्दी' },
  ];

  return (
    <div
      role="group"
      aria-label="Choose language"
      className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5"
    >
      {langs.map((l) => {
        const active = language === l.code;
        return (
          <button
            key={l.code}
            type="button"
            onClick={() => setLanguage(l.code)}
            aria-pressed={active}
            className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              active
                ? 'bg-[var(--primary)] text-[var(--primary-ink)]'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useApp();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
      className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)] hover:text-[var(--ink)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
    >
      {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
    </button>
  );
}

export function MatchBadge({ status }: { status: 'likely_eligible' | 'need_more_info' | 'not_eligible' }) {
  const { language } = useApp();
  const labels = {
    likely_eligible: { en: 'Likely eligible', kn: 'ಅರ್ಹರಾಗುವ ಸಾಧ್ಯತೆ', hi: 'संभावित पात्र' },
    need_more_info: { en: 'Need more info', kn: 'ಇನ್ನಷ್ಟು ಮಾಹಿತಿ ಬೇಕು', hi: 'अधिक जानकारी चाहिए' },
    not_eligible: { en: 'Not eligible', kn: 'ಅರ್ಹರಲ್ಲ', hi: 'पात्र नहीं' },
  };

  // Note: NEVER red for not_eligible (Section 6 rule — calm neutral ink)
  const styles = {
    likely_eligible: 'bg-[var(--likely-soft)] text-[var(--likely)] border-[var(--likely)]/25',
    need_more_info: 'bg-[var(--ask-soft)] text-[var(--ask)] border-[var(--ask)]/25',
    not_eligible: 'bg-[var(--no-soft)] text-[var(--no)] border-[var(--border)]',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {labels[status][language]}
    </span>
  );
}

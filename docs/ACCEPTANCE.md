# Hakku — Acceptance Checklist (Master Specification Sections 1–21)

*Design & developed by [mydesignnexus](https://www.mydesignnexus.in/) — https://www.mydesignnexus.in/*

- [x] **Section 1–2 (Mission, Honesty & Safety):** Free, non-government disclaimer everywhere; every match says "Likely eligible" and "The department makes the final decision"; zero payments or government form submissions; Aadhaar first 8 digits masked in memory.
- [x] **Section 3 (Architecture & Manus Platform):** React 19 + TypeScript + Tailwind v4 + Express + Drizzle ORM on Manus Managed MySQL + Manus Storage + Manus LLM + Manus TTS. Zero external DBs/queues/keys required.
- [x] **Section 4 (22 Curated Official Schemes):** 12 Central + 10 Karnataka schemes with verified official sources, Kannada/Hindi/English translations, documents, steps, and JSON Logic rules.
- [x] **Section 5 (35-Table Schema & Deterministic Seed):** Migrated and idempotently seeded (`pnpm db:migrate && pnpm seed`).
- [x] **Section 6 (Visual Design System & 3D Hero):** Warm parchment palette, Fraunces + Plus Jakarta Sans + Noto Kannada/Devanagari, React Three Fiber *"Lane of Doors"* hero scene with reduced-motion fallback.
- [x] **Section 7–9 (Citizen Check, Results, OCR, Practice PDF, Tracker):** Voice + tap flow, 30-day private revocable link, grounded Q&A, merged checklist, Tesseract OCR + `sharp` Aadhaar masking, `pdf-lib` Practice Copy PDF.
- [x] **Section 10–12 (WhatsApp Simulator, NGO Console, Reports, Partner API, Content Ops):** Multi-org tenant isolation (404 across orgs), consent-first Partner API (403 -> 200 -> 403), two-person content review with step-up auth, `< 10` report suppression.
- [x] **Section 13–15 (Product Film & Placement):** Narrated 1080p/720p film with captions and `mydesignnexus` badge embedded directly after landing hero (`/#film`) and in `/guides`.
- [x] **Section 16–21 (Credits, Audits, Tests & Docs):** `pnpm check`, `pnpm build`, `pnpm test` (10/10 passing), `pnpm lint:design` (0 errors), `pnpm check:credits` (11/11 passing), plus `README.md`, `docs/WHATSAPP.md`, `docs/DIGILOCKER.md`, `docs/UI_AUDIT_REPORT.md`, `docs/FEATURE_AUDIT_REPORT.md`, and `docs/ACCEPTANCE.md`.

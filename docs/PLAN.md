<!--
  Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
  mydesignnexus
-->

# Hakku Implementation Plan

## Phases (Section 18)

- [x] **Phase 1: Skills & Plan** — Clone design skills repo, review core skills, create `DESIGN.md`, `docs/PLAN.md`, `docs/SKILLS_USED.md`, `docs/DECISIONS.md`.
- [ ] **Phase 2: Design System & Credits** — `shared/credits.ts`, `client/src/styles/tokens.css`, Hind/Hind Mysuru/Roboto Mono fonts, `client/src/motion/tokens.ts`, Doorway SVG, core UI components, 3D Lane of Doors scene, `/console/design-system`, `lint:design`, `check:credits`.
- [ ] **Phase 3: Data Model, Translations & Seed** — Drizzle MySQL schema (`drizzle/schema.ts`), `shared/profile.ts`, `shared/i18n/` (en, kn, hi), deterministic idempotent seed script for organisations, users, cases, applications, follow-ups, consents, public checks, WhatsApp conversations.
- [ ] **Phase 4: Auth, Roles, Step-up & Isolation** — Email/password login with bcryptjs, `hk_session` cookie (SameSite=None; Secure for HTTPS Preview), lockout after 5 failures, step-up verification, invite & password reset tokens, org isolation & RBAC middleware.
- [ ] **Phase 5: Scheme Editor, Rule Language & Two-Person Review** — JSON Logic rule builder with clause citations, test profile runner, RuleDiff, draft -> in_review -> published workflow enforcing `editor_id !== reviewer_id`.
- [ ] **Phase 6: Curating the Scheme Catalogue** — Research & verify 30+ real central and Karnataka schemes from official sources (myScheme, official ministry & Karnataka portals), with source URLs, excerpts, last-checked dates, and 2+ test profiles per scheme.
- [ ] **Phase 7: Eligibility Engine & Ranking** — `shared/engine.ts` three-valued JSON Logic evaluator (`likely_eligible`, `need_more_info`, `not_eligible`), value ranking without invented amounts, exclusions & prerequisites.
- [ ] **Phase 8: Question Planner & Web Check with Voice** — `shared/planner.ts` dynamic question selection (~10 questions), `/check` single-column flow in en/kn/hi, "I don't know", "Go back", voice input via Manus STT with confirmation step.
- [ ] **Phase 9: Results, Results Links & Grounded Answers** — `/r/:token` 30-day private results page, ranked MatchCards with ReasonList & SourceChip, grounded "Ask about this scheme" powered by Manus LLM with numeric verification against official record.
- [ ] **Phase 10: Checklist, Document Checks & Aadhaar Masking** — Merged deduplicated checklist with where-to-get instructions, `tesseract.js` OCR check, `sharp` Aadhaar first-8-digit masking in memory before storage, simulated DigiLocker adapter.
- [ ] **Phase 11: Practice Forms, Portal Steps & Application Tracker** — `pdf-lib` practice form PDF generator ("Practice copy: not an official form"), PortalSteps, ApplicationTracker.
- [ ] **Phase 12: WhatsApp Simulator & Live Adapter** — `/console/simulator` interactive WhatsApp simulator with voice notes, buttons, and checklists; `POST /webhooks/whatsapp` live adapter + `docs/WHATSAPP.md`.
- [ ] **Phase 13: NGO Console** — `/console` overview, `/console/cases`, `/console/cases/:id`, `/console/check`, `/console/applications`, `/console/followups`, `/console/reports` (minimum group size 10), `/console/activity`, settings.
- [ ] **Phase 14: Partner API, Consent Pages & Webhooks** — `/consent/:token`, `/console/api` (API keys, docs, consent requests, verified applications, webhooks, usage statements "no payment collected").
- [ ] **Phase 15: Public Catalogue, Changes, Safety, Admin & Jobs** — `/schemes`, `/schemes/:slug`, `/changes`, `/safety`, `/content/stale`, `/admin/*`, database-backed job queue & cron runner.
- [ ] **Phase 16: Landing Page, Film Section, Guides & Contact** — `/` in en/kn/hi with Hero + 3D Lane of Doors, `#film` section immediately after Hero, pinned scroll story, SafetyNotice, NGO/Partner sections, Rules trust section, FAQ, Contact us (+91 8861 241984), Footer; `/guides`, `/privacy`, `/terms`.
- [ ] **Phase 17: Tests, Performance & Hardening** — Vitest unit & Supertest integration tests, route manifest `/manus-routes.json`, `docs/TEST_REPORT.md`.
- [ ] **Phase 18: Post-build UI Audit (Section 15)** — `docs/SCREEN_INVENTORY.md`, automated layout & contrast checks, `docs/UI_AUDIT_REPORT.md`, fixes.
- [ ] **Phase 19: Feature Execution Audit (Section 16)** — `docs/FEATURE_MATRIX.md`, click/API/persistence/isolation audit, `docs/FEATURE_AUDIT_REPORT.md`.
- [ ] **Phase 20: Product Film (Section 13)** — `film/` workspace, `film/script.json`, Manus TTS narration, soft music bed, 8 chapters (01-08 + outro) rendered at 1080p & 720p with mydesignnexus badge, `film/coverage.md`, `film/SYNC_REPORT.md`, `film/QA.md`, uploaded to Manus Storage and embedded in `/#film` and `/guides`.
- [ ] **Phase 21: Final Acceptance Checklist & Deliverables** — `docs/ACCEPTANCE.md`, `README.md`, `docs/WHATSAPP.md`, `docs/DIGILOCKER.md`, `docs/DESIGN_CONFORMANCE.md`, final checkpoint & summary.

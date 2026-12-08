# Hakku

**MDN-DEMO-SW-26** · demo project by [MyDesignNexus](https://github.com/aiwithrakshi-dev)

| | |
|---|---|
| Demo number | MDN-DEMO-SW-26 |
| Live demo | https://hakku-hxxp2bsh.manus.space/ |
| Prompt | https://drive.google.com/file/d/1DzmWwILc-JDdUtqyZK2f7HBJ-8rnJ9YL/view?usp=sharing |
| Source archive | https://drive.google.com/file/d/1O50tKQXTrOHWIOzpKQTP1-MqHAmvCl6H/view?usp=sharing |
| Platform | manus.im |
| Developer | Rakshith |
| Licence | [MIT](LICENSE) |

---

# Hakku (ಹಕ್ಕು / हक़)

**Design & developed by [mydesignnexus](https://www.mydesignnexus.in/) — https://www.mydesignnexus.in/**  
**WhatsApp Contact:** [+91 8861 241984](https://wa.me/918861241984?text=Hi%2C%20I%20would%20like%20to%20know%20more%20about%20Hakku)

Hakku is a free, citizen-first government-scheme eligibility and application assistant for Central India and Karnataka in **Kannada, Hindi, and English**.

> **Honesty & Safety Notice:** Hakku is free and is not a government service. Every match is labelled **Likely eligible** (never guaranteed) and cites its verified official source and last-checked date. The government department makes the final decision. Never pay anyone to apply.

---

## Key Capabilities

- **Citizen Eligibility Check (`/check`)**: About 10 plain questions by tap or voice in Kannada, Hindi, and English, with `"I don't know"` (skip) and `"Go back"`, powered by a deterministic three-valued JSON Logic engine (`likely_eligible`, `need_more_info`, `not_eligible`).
- **Private 30-Day Results Link (`/r/:token`)**: Bookmarkable and revocable anytime, with ranked matches, official source links, grounded **"Ask about this scheme"** Q&A, merged deduplicated document checklist, **OCR readability check with automatic in-memory Aadhaar masking** (`sharp` blacks out the first 8 digits before storage), and downloadable **Practice Copy PDF** (`pdf-lib`).
- **Narrated Product Film (`/#film` & `/guides`)**: 100–130s narrated walkthrough in 1080p & 720p with subtitles and `mydesignnexus` badge on every frame, embedded directly after the landing hero.
- **NGO & Field Agent Console (`/console/*`)**: Org-scoped household caseloads, application stage tracking, due follow-ups, interactive **WhatsApp Simulator**, audit trail, and privacy-preserving reports (suppressing groups smaller than 10 as `"fewer than 10"`).
- **Consent-First Partner API (`/console/api`, `/consent/:token`)**: Banks and partner organisations cannot read a single citizen match until the citizen explicitly approves consent — and revoking consent immediately returns `403`.
- **Two-Person Content Operations (`/content`)**: Rule draft editor, independent reviewer approval (`editorId !== reviewerId`) with step-up password verification, automated test-profile verification, and public changelog (`/changes`).

---

## Demo Accounts (Password: `Demo@12345`)

| Email | Role | Organisation |
|---|---|---|
| `admin@hakku.demo` | Platform Admin | Platform |
| `editor@hakku.demo` | Content Editor | Platform |
| `reviewer@hakku.demo` | Content Reviewer | Platform |
| `admin@kalpavriksha.demo` | NGO Admin | Kalpavriksha Seva Trust (Hassan) |
| `agent@kalpavriksha.demo` | Field Agent | Kalpavriksha Seva Trust (Hassan) |
| `analyst@malnadbank.demo` | Partner Analyst | Malnad Grameena Bank |
| `admin@udupiyouth.demo` | NGO Admin | Udupi Youth Foundation (proves org isolation) |

---

## Commands

```bash
pnpm install        # Install dependencies
pnpm db:migrate     # Apply Drizzle MySQL migrations
pnpm seed           # Deterministic idempotent seed
pnpm dev            # Run Express + Vite dev server on port 3000
pnpm check          # TypeScript check
pnpm build          # Production build (Vite + esbuild)
pnpm test           # Run Vitest unit + live API security/isolation tests
pnpm lint:design    # Verify Section 6 design tokens & zero placeholders
pnpm check:credits  # Verify mydesignnexus credits & WhatsApp contact
pnpm film           # Rebuild 1080p/720p narrated product film
```

---

*Design & developed by mydesignnexus — https://www.mydesignnexus.in/*

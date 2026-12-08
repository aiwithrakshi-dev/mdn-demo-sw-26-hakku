<!--
  Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
  mydesignnexus
-->

# Hakku Design System ("The helpful neighbour")

## 1. Philosophy & Brand Essence
- **Brand Essence**: Warm, plain, and respectful — like a trusted neighbour who knows the forms. Soft paper (`#FBF8F3`), dark ink (`#1A1719`), one mulberry colour (`#8E2C48`) for action, large readable type, an icon and a word for everything, and nothing that resembles a government office or bank.
- **Built First For**: Low-cost Android phones in bright outdoor courtyards and people who read slowly or rely on voice.
- **Strict Exclusions**: No surface gradients, glassmorphism, neon, purple, tricolour/party colours, government emblems/logos, emoji icons, or stock photos.

## 2. Colour Tokens (Light default & Dark)

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` | `#FBF8F3` | `#121012` | App background |
| `--surface` | `#FFFFFF` | `#1B181B` | Cards, result sheets |
| `--surface-2` | `#F2EDE4` | `#242024` | Hover, resting inputs, table stripes |
| `--line` | `#E1D9CC` | `#352F35` | Hairlines & borders |
| `--ink` | `#1A1719` | `#EFEAE6` | Primary text |
| `--ink-2` | `#5E585C` | `#ABA4A6` | Secondary text (WCAG AA >= 4.5:1) |
| `--primary` | `#8E2C48` | `#F08AA6` | Primary buttons, links, focus ring |
| `--on-primary` | `#FFFFFF` | `#2E0A16` | Text on primary |
| `--likely` | `#1E7A4C` | `#4FD18F` | Likely eligible, verified, consent granted |
| `--ask` | `#A16207` | `#FACC15` | Need one more answer, pending, expiring |
| `--no` | `#6B6468` | `#9E979B` | Not eligible (calm grey, never red) |
| `--danger` | `#B42318` | `#F47067` | Errors, revocation, destructive actions |
| `--info` | `#2F5E9E` | `#86AEEA` | Official sources, last-checked notes, simulator |

## 3. Typography
- **Primary**: `Hind` (Latin & Devanagari) and `Hind Mysuru` (Kannada), weights 400, 500, 600, 700, `font-display: swap`.
- **Mono**: `Roboto Mono` (400) for IDs, acknowledgement numbers, and tokens.
- **Scale**:
  - `display`: `clamp(40px, 5vw, 60px)` / 66px, 700 (Landing hero only)
  - `h1`: 28px / 36px, 700
  - `h2`: 22px / 30px, 600
  - `h3`: 18px / 26px, 600
  - `body`: 17px / 28px, 400 (Kannada & Hindi: 18px / 30px)
  - `question`: 24px / 34px, 600
  - `body-sm`: 14px / 22px, 400 (never smaller than 13px for labels)
  - `label`: 13px / 18px, 600 (sentence case)
  - `figure-xl`: 40px / 44px, 700, `tabular-nums`

## 4. Spacing, Layout, Shape & Shadows
- **Spacing scale**: 4, 8, 12, 16, 20, 24, 32, 40, 56, 80 px.
- **Containers**: 1280px max width for public pages, 1440px for console, 560px single-column for `/check`.
- **Touch targets**: Minimum 48×48px for citizen controls; 40px height allowed in dense console tables.
- **Radii**: 8px (inputs, pills), 12px (buttons, cards), 20px (dialogs, phone/browser frames).
- **Shadows** (from `beautiful-shadows`):
  - `--shadow-1`: layered subtle elevation for popovers and interactive cards.
  - `--shadow-2`: layered deep neutral elevation for dialogs, phone frames, and browser frames.
- **Doorway Motif**: Rounded doorway SVG with a check mark at the threshold; check progress is a row of small doorways that light up; optional kolam dot grid behind empty states.

## 5. Motion (GSAP 3 + `@gsap/react`)
- Tokens in `client/src/motion/tokens.ts`: `xs: 0.1s`, `sm: 0.18s`, `md: 0.3s`, `lg: 0.5s`, `hero: 0.9s`.
- Eases: `power3.out` (enter), `power2.in` (exit). Stagger: `0.04s` (max 12 items).
- Respect `prefers-reduced-motion` via `gsap.matchMedia()`.
- Animate only `transform`, `opacity`, and SVG strokes.

## 6. 3D Scene (React Three Fiber)
- **"The lane of doors"**: Low-poly village lane at dusk with doors opening sequentially on scroll (landing hero) and subtle pointer drift (login side panel).
- Strictly absent from `/check`, `/r/:token`, and working console screens.
- Lazy-loaded with `<Canvas dpr={[1, 1.5]} frameloop="demand">` and clean static SVG/poster fallback under reduced motion or no WebGL.

## 7. Credits & Contact
- Source of truth: `shared/credits.ts`.
- Footer credit & WhatsApp contact on all public pages; sidebar foot credit in console; small credit on results, consent pages, and PDFs; watermark badge on every film frame.

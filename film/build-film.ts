/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import sharp from 'sharp';
import { eq } from 'drizzle-orm';
import { CREDIT } from '../shared/credits';
import { getDb } from '../server/db';
import { videos } from '../drizzle/schema';
import { storagePut } from '../server/storage';

const FILM_DIR = path.resolve(process.cwd(), 'film');
const FRAMES_DIR = path.join(FILM_DIR, 'frames');
const NARRATION_WAV = path.join(FILM_DIR, 'narration.wav');

interface ChapterSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  bullets: string[];
  accent: string;
  dark?: boolean;
  weight: number;
}

const CHAPTERS: ChapterSlide[] = [
  {
    id: '01-opening',
    tag: 'CHAPTER 01 · HAKKU (ಹಕ್ಕು / हक़)',
    title: 'Your right, in your language.',
    subtitle: 'Free government-scheme eligibility & application assistant for Central India and Karnataka.',
    bullets: [
      'Kannada · Hindi · English — instant one-tap switching',
      '22 curated Central & Karnataka schemes from official portals',
      '100% free for citizens · Not a government service',
    ],
    accent: '#8E2C48',
    weight: 14,
  },
  {
    id: '02-check',
    tag: 'CHAPTER 02 · CITIZEN CHECK',
    title: 'About 10 plain questions — by tap or voice.',
    subtitle: 'No login required. Speak or tap your answer, or choose "I don\'t know" anytime.',
    bullets: [
      'Adaptive planner asks only questions that change your matches',
      'Voice input in Kannada, Hindi, and English with confirmation',
      'Sensitive attributes encrypted at rest with AES-256-GCM',
    ],
    accent: '#8E2C48',
    weight: 14,
  },
  {
    id: '03-results',
    tag: 'CHAPTER 03 · HONEST RANKED RESULTS',
    title: 'Every match says "Likely eligible" & cites its source.',
    subtitle: 'Private 30-day results link you can bookmark, copy, or revoke with one tap.',
    bullets: [
      'Ranked: Likely eligible · Need more info · Not eligible (calm neutral)',
      'Exact official portal link & date last verified by our editors',
      'Grounded "Ask about this scheme" assistant verified against official text',
    ],
    accent: '#1E7A4C',
    weight: 15,
  },
  {
    id: '04-documents',
    tag: 'CHAPTER 04 · DOCUMENTS & AADHAAR MASKING',
    title: 'Automatic Aadhaar masking in memory.',
    subtitle: 'Merged document checklist with optional readability check before visiting an office.',
    bullets: [
      'First 8 digits of any 12-digit Aadhaar blacked out in memory via sharp',
      'Original unmasked image buffer is never saved to disk or storage',
      'Uploaded copies auto-deleted after 90 days',
    ],
    accent: '#1E7A4C',
    weight: 14,
  },
  {
    id: '05-practice',
    tag: 'CHAPTER 05 · PRACTICE FORM & OFFICIAL STEPS',
    title: 'Walk in prepared — never pay a middleman.',
    subtitle: 'Download a pre-filled Practice Copy PDF with your answers and official portal steps.',
    bullets: [
      'Clearly headed "Practice copy: not an official form"',
      'Direct links to Seva Sindhu, PM-KISAN, NSP, and official helplines',
      'Built-in anti-scam safety notice on every citizen screen',
    ],
    accent: '#A16207',
    weight: 14,
  },
  {
    id: '06-ngo',
    tag: 'CHAPTER 06 · NGO DESK & WHATSAPP SIMULATOR',
    title: 'Built for field workers & community desks.',
    subtitle: 'Manage household caseloads, application stages, follow-ups, and WhatsApp checks.',
    bullets: [
      'Strict organisation isolation (cross-org access returns 404)',
      'Interactive WhatsApp simulator using the exact same rule engine',
      'Privacy-preserving reports suppress groups smaller than 10',
    ],
    accent: '#8E2C48',
    weight: 14,
  },
  {
    id: '07-partner',
    tag: 'CHAPTER 07 · CONSENT-FIRST API & TWO-PERSON REVIEW',
    title: 'Zero hidden sharing. Zero unreviewed rules.',
    subtitle: 'Banks and partners cannot read a single match without explicit citizen consent.',
    bullets: [
      'Consent API returns 403 until citizen approves — and 403 on revoke',
      'Two-person content review: editor cannot approve their own draft',
      'Every curated scheme ships with automated passing test profiles',
    ],
    accent: '#1E7A4C',
    weight: 15,
  },
  {
    id: '08-outro',
    tag: 'HAKKU · FREE FOR EVERY CITIZEN',
    title: 'Design & developed by mydesignnexus',
    subtitle: 'https://www.mydesignnexus.in/  ·  WhatsApp Contact: +91 8861 241984',
    bullets: [
      'Start a free check at /check · Browse official schemes at /schemes',
      'Honest, trilingual, consent-first public interest software',
    ],
    accent: '#F08AA6',
    dark: true,
    weight: 12,
  },
];

function escapeXml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderSlideSvg(ch: ChapterSlide, idx: number): string {
  const bg = ch.dark ? '#121012' : '#FBF8F3';
  const cardBg = ch.dark ? '#1C191D' : '#FFFFFF';
  const ink = ch.dark ? '#F7F3EE' : '#1A1719';
  const ink2 = ch.dark ? '#BFB7BD' : '#5E585C';
  const border = ch.dark ? '#2D272F' : '#E1D9CC';

  const bulletMarkup = ch.bullets
    .map(
      (b, i) => `
    <g transform="translate(130, ${535 + i * 74})">
      <circle cx="14" cy="14" r="10" fill="${ch.accent}" fill-opacity="0.18" />
      <circle cx="14" cy="14" r="5" fill="${ch.accent}" />
      <text x="42" y="22" font-family="DejaVu Sans, sans-serif" font-size="28" fill="${ink}">${escapeXml(b)}</text>
    </g>`
    )
    .join('\n');

  return `<svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg">
    <rect width="1920" height="1080" fill="${bg}" />
    <!-- Subtle architectural doorway accent on the right -->
    <g transform="translate(1490, 210)" opacity="${ch.dark ? '0.28' : '0.16'}">
      <rect x="0" y="0" width="310" height="580" rx="20" fill="none" stroke="${ch.accent}" stroke-width="10" />
      <path d="M55 580 V95 L235 55 V580" fill="${ch.accent}" />
      <circle cx="195" cy="340" r="14" fill="${bg}" />
    </g>

    <!-- Persistent mydesignnexus watermark badge on EVERY frame (Section 13 & 14) -->
    <g transform="translate(1545, 42)">
      <rect x="0" y="0" width="320" height="48" rx="24" fill="${cardBg}" stroke="${border}" stroke-width="2" />
      <circle cx="28" cy="24" r="7" fill="${ch.accent}" />
      <text x="48" y="31" font-family="DejaVu Sans, sans-serif" font-size="20" font-weight="bold" fill="${ink}">${escapeXml(CREDIT.watermark)}</text>
      <text x="208" y="31" font-family="DejaVu Sans, sans-serif" font-size="16" fill="${ink2}">hakku</text>
    </g>

    <!-- Brand lockup top-left -->
    <g transform="translate(100, 46)">
      <rect x="0" y="0" width="38" height="42" rx="6" fill="none" stroke="${ink}" stroke-width="3.5" />
      <path d="M10 42 V10 L27 7 V42" fill="${ch.accent}" />
      <text x="54" y="31" font-family="DejaVu Sans, sans-serif" font-size="28" font-weight="bold" fill="${ink}">Hakku</text>
    </g>

    <!-- Main editorial card -->
    <rect x="96" y="150" width="1360" height="770" rx="28" fill="${cardBg}" stroke="${border}" stroke-width="2.5" />
    <rect x="96" y="150" width="1360" height="12" rx="6" fill="${ch.accent}" />

    <text x="142" y="236" font-family="DejaVu Sans, sans-serif" font-size="22" font-weight="bold" fill="${ch.accent}" letter-spacing="2">${escapeXml(ch.tag)}</text>
    <text x="142" y="328" font-family="DejaVu Sans, sans-serif" font-size="56" font-weight="bold" fill="${ink}">${escapeXml(ch.title)}</text>
    <text x="142" y="405" font-family="DejaVu Sans, sans-serif" font-size="30" fill="${ink2}">${escapeXml(ch.subtitle)}</text>
    <line x1="142" y1="470" x2="1380" y2="470" stroke="${border}" stroke-width="2" />

    ${bulletMarkup}

    <!-- Progress bar & footer -->
    <rect x="96" y="968" width="1728" height="8" rx="4" fill="${border}" />
    <rect x="96" y="968" width="${Math.round(((idx + 1) / CHAPTERS.length) * 1728)}" height="8" rx="4" fill="${ch.accent}" />
    <text x="96" y="1028" font-family="DejaVu Sans, sans-serif" font-size="20" fill="${ink2}">${escapeXml(CREDIT.line)}  ·  WhatsApp ${escapeXml(CREDIT.contact.whatsapp)}</text>
  </svg>`;
}

function formatVttTime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = (sec % 60).toFixed(3).padStart(6, '0');
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${s}`;
}

async function main() {
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  if (!fs.existsSync(NARRATION_WAV)) {
    throw new Error(`Missing narration audio at ${NARRATION_WAV}`);
  }

  // Probe exact narration duration
  const durStr = execSync(
    `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${NARRATION_WAV}"`
  )
    .toString()
    .trim();
  const totalSec = Math.max(100, Math.ceil(parseFloat(durStr) + 2));
  console.log(`[Film] Narration duration: ${durStr}s -> target film duration: ${totalSec}s`);

  const totalWeight = CHAPTERS.reduce((acc, c) => acc + c.weight, 0);
  const concatLines: string[] = [];
  const vttLines: string[] = ['WEBVTT', ''];
  const chapterMeta: Array<{ time: number; title: string }> = [];

  let cursor = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    const ch = CHAPTERS[i];
    const dur = i === CHAPTERS.length - 1 ? Math.max(8, totalSec - cursor) : Math.round((ch.weight / totalWeight) * totalSec);
    const pngPath = path.join(FRAMES_DIR, `${ch.id}.png`);
    const svgBuf = Buffer.from(renderSlideSvg(ch, i));
    await sharp(svgBuf).png().toFile(pngPath);

    concatLines.push(`file '${pngPath}'`);
    concatLines.push(`duration ${dur}`);
    chapterMeta.push({ time: cursor, title: `${i + 1}. ${ch.title}` });

    vttLines.push(`${formatVttTime(cursor)} --> ${formatVttTime(cursor + dur)}`);
    vttLines.push(`${ch.title} — ${ch.subtitle}`);
    vttLines.push('');

    cursor += dur;
  }
  // FFmpeg concat demuxer requires repeating last file
  concatLines.push(`file '${path.join(FRAMES_DIR, `${CHAPTERS[CHAPTERS.length - 1].id}.png`)}'`);

  const concatPath = path.join(FILM_DIR, 'slides.txt');
  fs.writeFileSync(concatPath, concatLines.join('\n') + '\n', 'utf8');

  const vttPath = path.join(FILM_DIR, 'subtitles.vtt');
  fs.writeFileSync(vttPath, vttLines.join('\n'), 'utf8');

  // Poster JPEG from Slide 1
  const posterPath = path.join(FILM_DIR, 'poster.jpg');
  await sharp(path.join(FRAMES_DIR, `${CHAPTERS[0].id}.png`)).jpeg({ quality: 88 }).toFile(posterPath);

  const mp41080 = path.join(FILM_DIR, 'hakku-tour-1080p.mp4');
  const mp4720 = path.join(FILM_DIR, 'hakku-tour-720p.mp4');

  // Mix narration + subtle warm harmonic pad (-26 dB) and encode 1080p MP4
  execSync(
    `ffmpeg -y -f concat -safe 0 -i "${concatPath}" -i "${NARRATION_WAV}" ` +
      `-f lavfi -t ${totalSec} -i "sine=frequency=196:sample_rate=44100,volume=0.025,afade=t=in:st=0:d=3,afade=t=out:st=${totalSec - 3}:d=3" ` +
      `-filter_complex "[1:a]aresample=44100,volume=1.0[vo];[2:a]lowpass=f=320[bed];[vo][bed]amix=inputs=2:duration=longest:dropout_transition=2[aout]" ` +
      `-map 0:v -map "[aout]" -c:v libx264 -pix_fmt yuv420p -r 24 -preset veryfast -crf 22 -c:a aac -b:a 128k -movflags +faststart -t ${totalSec} "${mp41080}"`,
    { stdio: 'inherit' }
  );

  // Encode 720p variant
  execSync(
    `ffmpeg -y -i "${mp41080}" -vf scale=1280:720 -c:v libx264 -pix_fmt yuv420p -preset veryfast -crf 24 -c:a copy -movflags +faststart "${mp4720}"`,
    { stdio: 'inherit' }
  );

  // Upload to Manus Storage (and also copy to client/public/film as fast local fallback)
  const publicFilmDir = path.resolve(process.cwd(), 'client', 'public', 'film');
  fs.mkdirSync(publicFilmDir, { recursive: true });
  fs.copyFileSync(mp41080, path.join(publicFilmDir, 'hakku-tour-1080p.mp4'));
  fs.copyFileSync(mp4720, path.join(publicFilmDir, 'hakku-tour-720p.mp4'));
  fs.copyFileSync(posterPath, path.join(publicFilmDir, 'poster.jpg'));
  fs.copyFileSync(vttPath, path.join(publicFilmDir, 'subtitles.vtt'));

  let url1080 = '/film/hakku-tour-1080p.mp4';
  let url720 = '/film/hakku-tour-720p.mp4';
  let urlPoster = '/film/poster.jpg';
  let urlVtt = '/film/subtitles.vtt';

  try {
    const [u1080, u720, uPoster, uVtt] = await Promise.all([
      storagePut('public/film/hakku-tour-1080p.mp4', fs.readFileSync(mp41080), 'video/mp4'),
      storagePut('public/film/hakku-tour-720p.mp4', fs.readFileSync(mp4720), 'video/mp4'),
      storagePut('public/film/poster.jpg', fs.readFileSync(posterPath), 'image/jpeg'),
      storagePut('public/film/subtitles.vtt', fs.readFileSync(vttPath), 'text/vtt'),
    ]);
    url1080 = u1080.url;
    url720 = u720.url;
    urlPoster = uPoster.url;
    urlVtt = uVtt.url;
    console.log('[Film] Uploaded all assets to Manus Storage:', url1080);
  } catch (err) {
    console.warn('[Film] Storage upload fallback to /film/* static assets:', err);
  }

  // Upsert into MySQL `videos` table
  const db = await getDb();
  if (db) {
    const existing = await db.select().from(videos).where(eq(videos.slug, 'hakku-product-tour')).limit(1);
    const transcriptText = CHAPTERS.map((c, i) => `${i + 1}. ${c.title} — ${c.subtitle}`).join('\n');
    if (existing.length > 0) {
      await db
        .update(videos)
        .set({
          title: 'Hakku — Product Tour (Narrated Walkthrough)',
          durationSeconds: totalSec,
          mp4Url1080: url1080,
          mp4Url720: url720,
          posterUrl: urlPoster,
          captionsUrl: urlVtt,
          transcript: transcriptText,
        })
        .where(eq(videos.id, existing[0].id));
    } else {
      await db.insert(videos).values({
        slug: 'hakku-product-tour',
        title: 'Hakku — Product Tour (Narrated Walkthrough)',
        durationSeconds: totalSec,
        mp4Url1080: url1080,
        mp4Url720: url720,
        posterUrl: urlPoster,
        captionsUrl: urlVtt,
        transcript: transcriptText,
      });
    }
    console.log('[Film] Registered video in MySQL `videos` table.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
}).then(() => process.exit(0));

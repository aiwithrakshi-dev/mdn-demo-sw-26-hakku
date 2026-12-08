<!--
  Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
  mydesignnexus
-->

# Architectural & Product Decisions

1. **Database Engine**: Using Manus's provisioned managed MySQL database via Drizzle ORM (`drizzle-orm/mysql2`), preserving the starter's resilient connection pool (`server/db.ts`) with 240s idle timeout and read retry.
2. **Authentication & Preview Cookies**: Implementing custom email/password authentication (`hk_session` HttpOnly cookie, bcrypt cost 12, 5-failure lockout, step-up password verification, single-use reset/invite tokens) as specified in Section 10. Setting `SameSite=None; Secure` when served over HTTPS (including embedded Cloud Preview iframe) and `SameSite=Lax` on plain local HTTP.
3. **API Architecture**: Providing full REST JSON API under `/api/v1/*` with Zod validation, consistent `{ error: { code, message, fields? } }` error envelopes, cursor pagination, and `X-Built-By: mydesignnexus` header on all responses, alongside `/api/health` for platform readiness.
4. **Honesty & Safety First**: Every match result explicitly says "Likely eligible", "Need one more answer", or "Not eligible" (calm grey, never red), shows official source URLs and last-checked dates, and states "The department makes the final decision." Hakku never asks for or stores a full 12-digit Aadhaar number; any uploaded image is masked in memory via `sharp` before persistence.
5. **Sensitive Fields**: Social category, minority status, and disability are encrypted at rest with AES-256-GCM (`MASTER_KEY`), only asked when a candidate scheme requires them, always offer "Prefer not to say", and are never disclosed to partners without explicit scoped consent.
6. **Grounded Q&A**: "Ask about this scheme" passes only the scheme's official database record and stored source excerpts as quoted data to Manus's built-in LLM (`$MANUS_API_URL/v1/chat/completions`), followed by a numeric verification pass that strips/flags any ungrounded figures.
7. **Media & Storage**: Product film, chapter clips, and masked citizen documents are stored via Manus's built-in object storage (`public/` for the product film and clips, `private/` for citizen documents served only through authenticated/authorized backend routes).

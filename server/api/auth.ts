/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { Router } from 'express';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { invites, memberships, outbox, passwordResets, sessions, users } from '../../drizzle/schema';
import { CREDIT } from '../../shared/credits';
import { getDb } from '../db';
import {
  clearFailedLogins,
  clearSessionCookie,
  createSession,
  grantStepUp,
  hashPassword,
  recordFailedLogin,
  requireAuth,
  requireOrgRole,
  setSessionCookie,
  validatePasswordStrength,
  verifyPassword,
  writeAudit,
} from '../lib/auth';
import { generateToken, hashToken } from '../lib/crypto';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: { code: 'INVALID_INPUT', message: 'Please enter a valid email and password.' },
    });
  }

  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Service unavailable.' } });

  const email = parsed.data.email.trim().toLowerCase();
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (rows.length === 0) {
    return res.status(401).json({
      error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' },
    });
  }

  const u = rows[0];
  if (u.lockedUntil && u.lockedUntil.getTime() > Date.now()) {
    return res.status(423).json({
      error: {
        code: 'ACCOUNT_LOCKED',
        message: 'Too many failed sign-in attempts. Please wait 15 minutes and try again.',
      },
    });
  }

  const ok = await verifyPassword(parsed.data.password, u.passwordHash);
  if (!ok) {
    await recordFailedLogin(u.id, u.failedLogins);
    await writeAudit({ actorUserId: u.id, action: 'auth.login_failed', targetType: 'user', targetId: u.id });
    return res.status(401).json({
      error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' },
    });
  }

  await clearFailedLogins(u.id);
  const { rawToken } = await createSession(u.id);
  setSessionCookie(req, res, rawToken);
  await writeAudit({ actorUserId: u.id, action: 'auth.login', targetType: 'user', targetId: u.id });

  const mems = await db.select().from(memberships).where(eq(memberships.userId, u.id)).limit(1);
  return res.json({
    user: {
      id: u.id,
      email: u.email,
      name: u.name,
      platformRole: u.platformRole,
      orgId: mems[0]?.orgId ?? null,
      orgRole: mems[0]?.role ?? null,
    },
  });
});

authRouter.post('/logout', async (req, res) => {
  const db = await getDb();
  if (db && req.authUser) {
    await db.delete(sessions).where(eq(sessions.id, req.authUser.sessionId));
    await writeAudit({ actorUserId: req.authUser.id, action: 'auth.logout', targetType: 'user', targetId: req.authUser.id });
  }
  clearSessionCookie(req, res);
  return res.json({ ok: true });
});

authRouter.get('/me', (req, res) => {
  return res.json({
    user: req.authUser ?? null,
    demoMode: process.env.DEMO_MODE !== 'false',
  });
});

authRouter.post('/step-up', requireAuth, async (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const rows = await db.select().from(users).where(eq(users.id, req.authUser!.id)).limit(1);
  if (rows.length === 0 || !(await verifyPassword(password, rows[0].passwordHash))) {
    return res.status(401).json({
      error: { code: 'INVALID_PASSWORD', message: 'Password did not match. Please try again.' },
    });
  }

  const until = await grantStepUp(req.authUser!.sessionId);
  await writeAudit({ actorUserId: req.authUser!.id, action: 'auth.step_up', targetType: 'session', targetId: req.authUser!.sessionId });
  return res.json({ ok: true, stepUpUntil: until.toISOString() });
});

authRouter.post('/forgot-password', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  let demoLink: string | undefined;

  if (rows.length > 0) {
    const rawToken = generateToken(24);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await db.insert(passwordResets).values({
      userId: rows[0].id,
      tokenHash: hashToken(rawToken),
      expiresAt,
    });
    const resetPath = `/reset-password/${rawToken}`;
    await db.insert(outbox).values({
      channel: 'email',
      recipient: email,
      subject: 'Reset your Hakku password',
      body: `Use this link within 30 minutes to reset your password: ${resetPath}\n\n${CREDIT.line}`,
    });
    if (process.env.DEMO_MODE !== 'false') {
      demoLink = resetPath;
    }
  }

  return res.json({
    ok: true,
    message: 'If an account matches that email, a reset link has been sent.',
    demoLink,
    demoNote: demoLink ? 'Demo mode: this link would be emailed.' : undefined,
  });
});

authRouter.post('/reset-password', async (req, res) => {
  const schema = z.object({ token: z.string().min(10), password: z.string() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Token and new password are required.' } });
  }
  const pwdErr = validatePasswordStrength(parsed.data.password);
  if (pwdErr) {
    return res.status(400).json({ error: { code: 'WEAK_PASSWORD', message: pwdErr } });
  }

  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const tokenHash = hashToken(parsed.data.token);
  const rows = await db
    .select()
    .from(passwordResets)
    .where(and(eq(passwordResets.tokenHash, tokenHash), isNull(passwordResets.usedAt), gt(passwordResets.expiresAt, new Date())))
    .limit(1);

  if (rows.length === 0) {
    return res.status(400).json({ error: { code: 'INVALID_TOKEN', message: 'This reset link is invalid or has expired.' } });
  }

  const pr = rows[0];
  const newHash = await hashPassword(parsed.data.password);
  await db.update(users).set({ passwordHash: newHash, failedLogins: 0, lockedUntil: null }).where(eq(users.id, pr.userId));
  await db.update(passwordResets).set({ usedAt: new Date() }).where(eq(passwordResets.id, pr.id));
  await writeAudit({ actorUserId: pr.userId, action: 'auth.password_reset', targetType: 'user', targetId: pr.userId });

  return res.json({ ok: true });
});

authRouter.post('/invite', requireOrgRole('org_admin'), async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    role: z.enum(['org_admin', 'field_agent', 'partner_analyst']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Valid email and role required.' } });
  }
  const db = await getDb();
  if (!db || !req.authUser?.orgId) {
    return res.status(400).json({ error: { code: 'NO_ORG', message: 'Organisation required.' } });
  }
  const rawToken = generateToken(24);
  await db.insert(invites).values({
    orgId: req.authUser.orgId,
    email: parsed.data.email.trim().toLowerCase(),
    role: parsed.data.role,
    tokenHash: hashToken(rawToken),
    invitedBy: req.authUser.id,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });
  const invitePath = `/invite/${rawToken}`;
  await db.insert(outbox).values({
    channel: 'email',
    recipient: parsed.data.email,
    subject: 'You are invited to join Hakku',
    body: `Accept your invitation within 7 days: ${invitePath}\n\n${CREDIT.line}`,
  });
  return res.json({
    ok: true,
    demoLink: process.env.DEMO_MODE !== 'false' ? invitePath : undefined,
    demoNote: 'Demo mode: this link would be emailed.',
  });
});

authRouter.post('/accept-invite', async (req, res) => {
  const schema = z.object({ token: z.string().min(10), name: z.string().min(2), password: z.string() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Name, password, and valid invite token required.' } });
  }
  const pwdErr = validatePasswordStrength(parsed.data.password);
  if (pwdErr) return res.status(400).json({ error: { code: 'WEAK_PASSWORD', message: pwdErr } });

  const db = await getDb();
  if (!db) return res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' } });

  const rows = await db
    .select()
    .from(invites)
    .where(and(eq(invites.tokenHash, hashToken(parsed.data.token)), isNull(invites.usedAt), gt(invites.expiresAt, new Date())))
    .limit(1);

  if (rows.length === 0) {
    return res.status(400).json({ error: { code: 'INVALID_TOKEN', message: 'This invitation link is invalid or expired.' } });
  }
  const inv = rows[0];
  const pwdHash = await hashPassword(parsed.data.password);
  const [insUser] = await db.insert(users).values({
    email: inv.email,
    name: parsed.data.name.trim(),
    passwordHash: pwdHash,
    platformRole: 'none',
  });
  const userId = Number(insUser.insertId);
  await db.insert(memberships).values({ userId, orgId: inv.orgId, role: inv.role });
  await db.update(invites).set({ usedAt: new Date() }).where(eq(invites.id, inv.id));

  const { rawToken } = await createSession(userId);
  setSessionCookie(req, res, rawToken);
  return res.json({ ok: true });
});

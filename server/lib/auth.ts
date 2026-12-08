/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import bcrypt from 'bcryptjs';
import type { NextFunction, Request, Response } from 'express';
import { and, eq, gt } from 'drizzle-orm';
import { auditLog, memberships, orgs, sessions, users } from '../../drizzle/schema';
import { getDb } from '../db';
import { generateToken, hashToken } from './crypto';

export const SESSION_COOKIE = 'hk_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours sliding
const STEP_UP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes after 5 failed attempts

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  platformRole: 'none' | 'admin' | 'content_editor' | 'content_reviewer';
  orgId: number | null;
  orgName: string | null;
  orgKind: 'ngo' | 'bank' | 'csr' | 'employer' | null;
  orgRole: 'org_admin' | 'field_agent' | 'partner_analyst' | null;
  sessionId: number;
  stepUpUntil: Date | null;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser | null;
    }
  }
}

const COMMON_PASSWORDS = new Set([
  'password123',
  '1234567890',
  'qwerty1234',
  'admin12345',
  'welcome123',
]);

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 10) return 'Password must be at least 10 characters long.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  if (COMMON_PASSWORDS.has(password.toLowerCase())) {
    return 'Please choose a less common password.';
  }
  return null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function isHttpsRequest(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim().toLowerCase() === 'https') {
    return true;
  }
  const host = req.headers.host || '';
  if (host.includes('.manus.computer') || host.includes('.manuspre.computer') || host.includes('.manus.space')) {
    return true;
  }
  return req.secure;
}

export function setSessionCookie(req: Request, res: Response, rawToken: string) {
  const https = isHttpsRequest(req);
  res.cookie(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    secure: https,
    sameSite: https ? 'none' : 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS,
  });
}

export function clearSessionCookie(req: Request, res: Response) {
  const https = isHttpsRequest(req);
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: https,
    sameSite: https ? 'none' : 'lax',
    path: '/',
  });
}

export async function createSession(userId: number): Promise<{ rawToken: string; expiresAt: Date }> {
  const db = await getDb();
  if (!db) throw new Error('Database unavailable');
  const rawToken = generateToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt,
  });
  return { rawToken, expiresAt };
}

export async function writeAudit(params: {
  orgId?: number | null;
  actorUserId?: number | null;
  action: string;
  targetType: string;
  targetId?: string | number | null;
  meta?: Record<string, unknown>;
}) {
  const db = await getDb();
  if (!db) return;
  await db.insert(auditLog).values({
    orgId: params.orgId ?? null,
    actorUserId: params.actorUserId ?? null,
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId !== undefined && params.targetId !== null ? String(params.targetId) : null,
    meta: params.meta ?? {},
  });
}

export async function resolveAuthMiddleware(req: Request, _res: Response, next: NextFunction) {
  try {
    const rawToken = req.cookies?.[SESSION_COOKIE];
    if (!rawToken || typeof rawToken !== 'string') {
      req.authUser = null;
      return next();
    }
    const db = await getDb();
    if (!db) {
      req.authUser = null;
      return next();
    }
    const tokenHash = hashToken(rawToken);
    const now = new Date();
    const sessRows = await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
      .limit(1);

    if (sessRows.length === 0) {
      req.authUser = null;
      return next();
    }
    const sess = sessRows[0];
    const userRows = await db.select().from(users).where(eq(users.id, sess.userId)).limit(1);
    if (userRows.length === 0) {
      req.authUser = null;
      return next();
    }
    const u = userRows[0];

    // Sliding expiry refresh
    await db
      .update(sessions)
      .set({ expiresAt: new Date(Date.now() + SESSION_TTL_MS) })
      .where(eq(sessions.id, sess.id));

    const memRows = await db
      .select({
        orgId: memberships.orgId,
        role: memberships.role,
        orgName: orgs.name,
        orgKind: orgs.kind,
      })
      .from(memberships)
      .innerJoin(orgs, eq(memberships.orgId, orgs.id))
      .where(eq(memberships.userId, u.id))
      .limit(1);

    const mem = memRows[0];
    req.authUser = {
      id: u.id,
      email: u.email,
      name: u.name,
      platformRole: u.platformRole,
      orgId: mem?.orgId ?? null,
      orgName: mem?.orgName ?? null,
      orgKind: mem?.orgKind ?? null,
      orgRole: mem?.role ?? null,
      sessionId: sess.id,
      stepUpUntil: sess.stepUpUntil,
    };
    return next();
  } catch {
    req.authUser = null;
    return next();
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.authUser) {
    return res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Please sign in to continue.' },
    });
  }
  return next();
}

export function requirePlatformRole(...roles: Array<'admin' | 'content_editor' | 'content_reviewer'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Please sign in to continue.' },
      });
    }
    if (!roles.includes(req.authUser.platformRole as 'admin' | 'content_editor' | 'content_reviewer')) {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Your account role does not allow this action.' },
      });
    }
    return next();
  };
}

export function requireOrgRole(...roles: Array<'org_admin' | 'field_agent' | 'partner_analyst'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Please sign in to continue.' },
      });
    }
    if (req.authUser.platformRole === 'admin') {
      return next();
    }
    if (!req.authUser.orgId || !req.authUser.orgRole || !roles.includes(req.authUser.orgRole)) {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Organisation permission required for this action.' },
      });
    }
    return next();
  };
}

export function requireStepUp(req: Request, res: Response, next: NextFunction) {
  if (!req.authUser) {
    return res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Please sign in to continue.' },
    });
  }
  if (!req.authUser.stepUpUntil || req.authUser.stepUpUntil.getTime() < Date.now()) {
    return res.status(403).json({
      error: {
        code: 'STEP_UP_REQUIRED',
        message: 'Please re-enter your password to confirm this sensitive action.',
      },
    });
  }
  return next();
}

export async function recordFailedLogin(userId: number, currentFailures: number) {
  const db = await getDb();
  if (!db) return;
  const nextCount = currentFailures + 1;
  const lockedUntil = nextCount >= 5 ? new Date(Date.now() + LOCKOUT_MS) : null;
  await db
    .update(users)
    .set({ failedLogins: nextCount, lockedUntil })
    .where(eq(users.id, userId));
}

export async function clearFailedLogins(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(users)
    .set({ failedLogins: 0, lockedUntil: null })
    .where(eq(users.id, userId));
}

export async function grantStepUp(sessionId: number): Promise<Date> {
  const db = await getDb();
  if (!db) throw new Error('Database unavailable');
  const until = new Date(Date.now() + STEP_UP_TTL_MS);
  await db.update(sessions).set({ stepUpUntil: until }).where(eq(sessions.id, sessionId));
  return until;
}

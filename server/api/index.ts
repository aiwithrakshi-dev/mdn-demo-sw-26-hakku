/*!
 * Hakku · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import type { Express } from 'express';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { CREDIT } from '../../shared/credits';
import { resolveAuthMiddleware } from '../lib/auth';
import { authRouter } from './auth';
import { checkRouter } from './check';
import { documentsRouter } from './documents';
import { consoleRouter } from './console';
import { contentPartnerAdminRouter } from './content-partner-admin';

export function registerHakkuApi(app: Express) {
  app.use(cookieParser());

  // Security & credit headers on every response (Section 14.3 & Section 16)
  app.use((_req, res, next) => {
    res.setHeader('X-Built-By', CREDIT.name);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Rate limit auth endpoints gently
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Attach authenticated user if hk_session cookie is valid
  app.use('/api/v1', resolveAuthMiddleware);

  // Mount REST v1 routers
  app.use('/api/v1/auth', authLimiter, authRouter);
  app.use('/api/v1', checkRouter);
  app.use('/api/v1', documentsRouter);
  app.use('/api/v1', consoleRouter);
  app.use('/api/v1', contentPartnerAdminRouter);

  // Also mount live WhatsApp webhook at top-level /webhooks/whatsapp (Section 9.9)
  app.get('/webhooks/whatsapp', (req, res) => {
    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
    if (verifyToken && req.query['hub.verify_token'] === verifyToken) {
      return res.status(200).send(req.query['hub.challenge']);
    }
    return res.status(200).json({ status: 'inactive', note: 'Configure WhatsApp Cloud API in Org Settings.' });
  });
  app.post('/webhooks/whatsapp', (_req, res) => {
    return res.status(200).json({ received: true, mode: process.env.WHATSAPP_ACCESS_TOKEN ? 'live' : 'simulator_only' });
  });
}

import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { loginSchema, registerSchema } from './auth.schemas';
import type { AuthService } from './auth.service';
import type { LoginLimiter } from '../../middleware/loginRateLimit';

/** Routes under /api/auth (public). */
export function authRouter(auth: AuthService, loginLimiter: LoginLimiter): Router {
  const router = Router();

  router.post('/register', validate(registerSchema), async (_req, res) => {
    res.status(201).json(await auth.register(res.locals.body));
  });

  // The limiter runs first so blocked accounts never reach the password check.
  router.post('/login', loginLimiter.middleware, validate(loginSchema), async (_req, res) => {
    const session = await auth.login(res.locals.body);
    await loginLimiter.reset(res.locals.body.email);
    res.json(session);
  });

  return router;
}

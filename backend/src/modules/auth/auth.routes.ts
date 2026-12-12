import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { validate } from '../../middleware/validate';
import { loginSchema, registerSchema } from './auth.schemas';
import { AuthService } from './auth.service';

/** Routes under /api/auth. */
export function authRouter(db: PrismaClient): Router {
  const service = new AuthService(db);
  const router = Router();

  router.post('/register', validate(registerSchema), async (_req, res) => {
    res.status(201).json(await service.register(res.locals.body));
  });

  router.post('/login', validate(loginSchema), async (_req, res) => {
    res.json(await service.login(res.locals.body));
  });

  return router;
}

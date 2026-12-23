import type { Request, Response, NextFunction } from 'express';
import { getSessionUser, type SafeUser } from '../lib/auth';

declare global {
  namespace Express {
    interface Request {
      user?: SafeUser;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const user = await getSessionUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.user = user;
  next();
}

export async function requireClubHead(req: Request, res: Response, next: NextFunction) {
  const user = req.user || (await getSessionUser(req));
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.user = user;
  if (user.role !== 'CLUB_HEAD') {
    return res.status(403).json({ error: 'Only Club Heads have permission to perform this action.' });
  }
  next();
}

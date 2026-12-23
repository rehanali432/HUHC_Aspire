import { Router } from 'express';
import db from '../lib/db';
import {
  verifyPassword,
  signAuthToken,
  getSessionUser,
  AUTH_COOKIE_NAME,
} from '../lib/auth';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await db.user.findUnique({
      where: { email: String(email).toLowerCase().trim() },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.status !== 'ACTIVE') {
      return res.status(403).json({
        error: 'Your account is deactivated. Please contact your Club Head.',
      });
    }

    const isMatch = await verifyPassword(String(password), user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      role: user.role as 'CLUB_HEAD' | 'VOLUNTEER',
      fullName: user.fullName,
    });

    const safeUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      status: user.status,
      phone: user.phone,
    };

    res.cookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });

    return res.json({ success: true, user: safeUser });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal server error occurred during login' });
  }
});

router.post('/logout', (_req, res) => {
  res.cookie(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });

  return res.json({ success: true, message: 'Logged out successfully' });
});

router.get('/me', async (req, res) => {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return res.status(401).json({ user: null });
    }
    return res.json({ user });
  } catch {
    return res.status(500).json({ user: null, error: 'Failed to fetch session' });
  }
});

export default router;

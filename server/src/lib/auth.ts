import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Request } from 'express';
import db from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'huhc-aspire-super-secure-jwt-secret-key-2026';
export const AUTH_COOKIE_NAME = 'huhc_auth_token';

export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: 'CLUB_HEAD' | 'VOLUNTEER';
  fullName: string;
}

export interface SafeUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: 'CLUB_HEAD' | 'VOLUNTEER';
  status: string;
  avatarUrl?: string | null;
}

export async function hashPassword(plainText: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainText, salt);
}

export async function verifyPassword(plainText: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plainText, hash);
}

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyAuthToken(token: string): AuthTokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
  } catch {
    return null;
  }
}

export async function getSessionUser(req: Request): Promise<SafeUser | null> {
  try {
    const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    const token = cookieToken || bearerToken;

    if (!token) return null;

    const payload = verifyAuthToken(token);
    if (!payload?.userId) return null;

    const user = await db.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        status: true,
        avatarUrl: true,
      },
    });

    if (!user || user.status !== 'ACTIVE') {
      return null;
    }

    return user as SafeUser;
  } catch (error) {
    console.error('Error fetching session user:', error);
    return null;
  }
}

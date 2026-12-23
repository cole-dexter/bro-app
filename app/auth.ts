import { env } from 'cloudflare:workers';
import { cookies } from 'next/headers';
import { getUserById } from 'app/db';

export const SESSION_COOKIE_NAME = 'bro-session';
const LEGACY_COOKIES = ['auth-session', 'user-info'] as const;
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
const TOKEN_VERSION = 'v2';

export interface SessionUser {
  id: number;
  email: string;
  username: string;
  emailVerified: boolean;
  displayName: string;
  bio: string;
  profileImageUrl: string | null;
}

interface SessionPayload {
  sub: number;
  v: 2;
  iat: number;
  exp: number;
}

type AuthEnv = {
  AUTH_SECRET?: string;
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function getAuthSecret(): string | null {
  const cfEnv = env as unknown as AuthEnv;
  const secret = cfEnv?.AUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!secret || secret.trim().length < 16) {
    return null;
  }
  return secret.trim();
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): Uint8Array<ArrayBuffer> | null {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) return null;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signSessionToken(userId: number): Promise<string> {
  const secret = getAuthSecret();
  if (!secret) {
    throw new Error('AUTH_SECRET is not configured (must be at least 16 characters)');
  }

  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: userId,
    v: 2,
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  };

  const payloadB64 = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signingInput = `${TOKEN_VERSION}.${payloadB64}`;
  const key = await importHmacKey(secret);
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(signingInput));
  const sigB64 = toBase64Url(new Uint8Array(sigBuffer));

  return `${signingInput}.${sigB64}`;
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  const secret = getAuthSecret();
  if (!secret) return null;

  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== TOKEN_VERSION) {
    return null;
  }

  const [version, payloadB64, sigB64] = parts;
  const sigBytes = fromBase64Url(sigB64);
  const payloadBytes = fromBase64Url(payloadB64);
  if (!sigBytes || !payloadBytes) {
    return null;
  }

  try {
    const key = await importHmacKey(secret);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      encoder.encode(`${version}.${payloadB64}`)
    );
    if (!valid) return null;

    const parsed = JSON.parse(decoder.decode(payloadBytes)) as Partial<SessionPayload>;
    const now = Math.floor(Date.now() / 1000);
    if (
      parsed.v !== 2 ||
      typeof parsed.sub !== 'number' ||
      !Number.isInteger(parsed.sub) ||
      parsed.sub <= 0 ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= now
    ) {
      return null;
    }

    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: number): Promise<void> {
  const token = await signSessionToken(userId);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  // Explicitly clear deprecated unsigned cookies so old sessions are invalidated
  for (const legacyName of LEGACY_COOKIES) {
    cookieStore.delete(legacyName);
  }
}

export async function clearSessionCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  for (const legacyName of LEGACY_COOKIES) {
    cookieStore.delete(legacyName);
  }
}

/**
 * Cryptographically verifies the signed `bro-session` cookie and confirms the
 * user exists in D1. Legacy unsigned `auth-session` / `user-info` cookies are
 * strictly ignored and rejected.
 */
export async function getVerifiedSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);
  if (!sessionCookie?.value) {
    return null;
  }

  const payload = await verifySessionToken(sessionCookie.value);
  if (!payload) {
    return null;
  }

  const users = await getUserById(payload.sub);
  if (users.length === 0) {
    return null;
  }

  const user = users[0];
  return {
    id: user.id,
    email: user.email || '',
    username: user.username || '',
    emailVerified: Boolean(user.emailVerified),
    displayName: user.displayName || '',
    bio: user.bio || '',
    profileImageUrl: user.profileImageUrl ? `/api/avatar/${user.id}` : null,
  };
}

export async function auth(): Promise<{ user: SessionUser } | null> {
  const user = await getVerifiedSession();
  if (!user) return null;
  return { user };
}

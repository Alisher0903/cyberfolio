import { createHmac, timingSafeEqual } from 'node:crypto';
import { getEnv } from './env.js';

/**
 * Secrets used for keyed hashes. `API_HMAC_SECRET` is the dedicated secret; until it is
 * configured we fall back to the Supabase service-role key, which is what older resume
 * hashes were created with. Once the dedicated secret is set, the service-role key is
 * still tried as `legacy`, so existing cloud resumes keep working and are re-keyed on access.
 */
export function hashSecrets(): { current: string; legacy: string | null } {
  const env = getEnv();
  if (env.API_HMAC_SECRET) {
    return { current: env.API_HMAC_SECRET, legacy: env.SUPABASE_SERVICE_ROLE_KEY };
  }
  return { current: env.SUPABASE_SERVICE_ROLE_KEY, legacy: null };
}

export const hmacHex = (secret: string, value: string) =>
  createHmac('sha256', secret).update(value).digest('hex');

export const resumeKeyHash = (secret: string, key: string) =>
  hmacHex(secret, key.normalize('NFKC'));

export const resumeUpdateToken = (secret: string, id: string, keyHash: string) =>
  hmacHex(secret, `resume-update:${id}:${keyHash}`);

/**
 * Keyed hash of the client IP for rate limiting. A plain SHA-256 of an IPv4 address can be
 * reversed by brute force over the whole address space; an HMAC with a server secret cannot.
 */
export const ipHash = (secret: string, scope: 'contact' | 'resume', ip: string) =>
  hmacHex(secret, `ip:${scope}:${ip}`);

export function tokensMatch(actual: string | undefined, expected: string) {
  if (!actual || actual.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
}

/** Vercel overwrites `x-forwarded-for` with the real client address, so its first entry is trusted. */
export function clientIp(forwardedFor: string | undefined) {
  return forwardedFor?.split(',')[0]?.trim() || 'unknown';
}

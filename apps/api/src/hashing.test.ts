import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { clientIp, ipHash, resumeKeyHash, tokensMatch } from './hashing';

const base = {
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_ANON_KEY: 'test-public-key-1234567890',
  SUPABASE_SERVICE_ROLE_KEY: 'test-service-key-1234567890',
};

describe('keyed hashing', () => {
  it('keeps legacy resume hashes byte-identical when no dedicated secret is set', () => {
    const legacy = createHmac('sha256', base.SUPABASE_SERVICE_ROLE_KEY)
      .update('my-recovery-key'.normalize('NFKC'))
      .digest('hex');
    expect(resumeKeyHash(base.SUPABASE_SERVICE_ROLE_KEY, 'my-recovery-key')).toBe(legacy);
  });

  it('does not expose a reversible IP digest and separates scopes', () => {
    const contact = ipHash('s'.repeat(32), 'contact', '203.0.113.7');
    const resume = ipHash('s'.repeat(32), 'resume', '203.0.113.7');
    expect(contact).not.toBe(resume);
    expect(contact).not.toBe(ipHash('t'.repeat(32), 'contact', '203.0.113.7'));
  });

  it('takes the first forwarded address and tolerates a missing header', () => {
    expect(clientIp('203.0.113.7, 10.0.0.1')).toBe('203.0.113.7');
    expect(clientIp(undefined)).toBe('unknown');
  });

  it('compares tokens only when lengths match', () => {
    expect(tokensMatch('abc', 'abc')).toBe(true);
    expect(tokensMatch('abc', 'abcd')).toBe(false);
    expect(tokensMatch(undefined, 'abc')).toBe(false);
  });
});

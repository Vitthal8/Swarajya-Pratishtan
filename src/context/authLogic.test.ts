/**
 * Unit tests for the pure auth/validation logic exported from AppContext:
 * hashPin / verifyPin / validateRegistration / normalizeSettings.
 *
 * The Firestore module (`src/firebase`) and the React context module itself
 * are mocked away so these tests run in plain Node (no browser, no network).
 */
import { describe, it, expect, vi } from 'vitest';

// Mock firebase.ts before importing AppContext (which imports `db` from it).
vi.mock('./firebase', () => ({ db: {} }));
// Mock firebase/firestore so none of the SDK initializes during import.
vi.mock('firebase/firestore', () => {
  const noop: any = () => ({});
  return new Proxy({}, { get: (_t, prop) => (prop === '__esModule' ? true : noop) });
});

import {
  hashPin,
  verifyPin,
  validateRegistration,
  normalizeSettings,
  DEFAULT_SETTINGS,
} from './AppContext';

const VALID = { name: 'तानाजी पाटील', phone: '9876543210', pin: '1234', confirmPin: '1234' };

describe('validateRegistration', () => {
  it('accepts a fully valid registration', () => {
    expect(validateRegistration(VALID)).toEqual({ ok: true });
  });

  it('rejects missing / too-short names', () => {
    expect(validateRegistration({ ...VALID, name: '' }).ok).toBe(false);
    expect(validateRegistration({ ...VALID, name: 'A' }).ok).toBe(false);
  });

  it('rejects non-10-digit phones (after normalizing separators)', () => {
    expect(validateRegistration({ ...VALID, phone: '98765' }).ok).toBe(false);
    expect(validateRegistration({ ...VALID, phone: '' }).ok).toBe(false);
    // formatting characters are stripped, digits kept -> valid
    expect(validateRegistration({ ...VALID, phone: '+91 98765-43210' }).ok).toBe(true);
  });

  it('rejects PINs shorter than 4 or longer than 8 digits / non-digits', () => {
    expect(validateRegistration({ ...VALID, pin: '123' }).ok).toBe(false);
    expect(validateRegistration({ ...VALID, pin: '123456789' }).ok).toBe(false);
    expect(validateRegistration({ ...VALID, pin: 'abcd' }).ok).toBe(false);
  });

  it('rejects mismatched confirmPin (registration PIN confirmation)', () => {
    const res = validateRegistration({ ...VALID, confirmPin: '9999' });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toContain('जुळत नाही');
  });

  it('skips the confirm check when confirmPin is not supplied', () => {
    expect(validateRegistration({ ...VALID, confirmPin: undefined }).ok).toBe(true);
  });
});

describe('hashPin / verifyPin', () => {
  it('produces a "hash:salt" pair that verifies against the original PIN', async () => {
    const stored = await hashPin('4321');
    expect(stored).toMatch(/^[0-9a-f]{64}:[0-9a-f]+$/);
    expect(await verifyPin('4321', stored)).toBe(true);
  });

  it('rejects a wrong PIN', async () => {
    const stored = await hashPin('4321');
    expect(await verifyPin('1111', stored)).toBe(false);
  });

  it('uses a fresh random salt per call (same PIN -> different hashes)', async () => {
    const [a, b] = await Promise.all([hashPin('4321'), hashPin('4321')]);
    expect(a).not.toBe(b);
    expect(await verifyPin('4321', a)).toBe(true);
    expect(await verifyPin('4321', b)).toBe(true);
  });

  it('never returns the plaintext PIN in the stored value', async () => {
    const stored = await hashPin('9876');
    expect(stored).not.toContain('9876');
  });

  it('rejects malformed / legacy-plaintext stored hashes', async () => {
    // No colon separator at all (legacy plaintext record)
    expect(await verifyPin('1234', 'plaintextpin')).toBe(false);
    // Too many segments
    expect(await verifyPin('1234', 'a:b:c')).toBe(false);
    // Empty string
    expect(await verifyPin('1234', '')).toBe(false);
    // Correct format but garbage hash part
    expect(await verifyPin('1234', `${'0'.repeat(64)}:deadbeef`)).toBe(false);
  });
});

describe('normalizeSettings', () => {
  it('fills every missing field with defaults (no undefined rendering)', () => {
    const s = normalizeSettings({});
    expect(s.mandalName).toBe(DEFAULT_SETTINGS.mandalName);
    expect(s.address).toBe(DEFAULT_SETTINGS.address);
    expect(Object.values(s).every((v) => v !== undefined)).toBe(true);
  });

  it('survives null / undefined / non-object inputs', () => {
    for (const bad of [null, undefined, 42, 'str']) {
      expect(normalizeSettings(bad).mandalName).toBe(DEFAULT_SETTINGS.mandalName);
    }
  });

  it('preserves stored values over defaults', () => {
    const s = normalizeSettings({ mandalName: 'स्वराज्य प्रतिष्ठान', upiId: 'x@ybl' });
    expect(s.mandalName).toBe('स्वराज्य प्रतिष्ठान');
    expect(s.upiId).toBe('x@ybl');
    expect(s.tagline).toBe(DEFAULT_SETTINGS.tagline); // untouched fields keep defaults
  });
});

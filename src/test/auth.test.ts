import { describe, expect, it } from 'vitest';
import {
  GENTLE_PASSPHRASE_ERROR,
  validateUserPassphrase,
} from '../utils/auth';

describe('two-person passphrase validation', () => {
  it("validates Nazneen using Habeeb's name case-insensitively with trimming", () => {
    expect(validateUserPassphrase('nazneen', 'habeeb')).toBe(true);
    expect(validateUserPassphrase('nazneen', '  HaBeEb  ')).toBe(true);
    expect(validateUserPassphrase('nazneen', 'HABEEB\n')).toBe(true);
  });

  it("validates Habeeb using Nazneen's name case-insensitively with trimming", () => {
    expect(validateUserPassphrase('habeeb', 'nazneen')).toBe(true);
    expect(validateUserPassphrase('habeeb', '  NaZnEeN ')).toBe(true);
    expect(validateUserPassphrase('habeeb', 'NAZNEEN')).toBe(true);
  });

  it('rejects empty, own-name, or mismatched passphrases', () => {
    expect(validateUserPassphrase('nazneen', '')).toBe(false);
    expect(validateUserPassphrase('nazneen', '   ')).toBe(false);
    expect(validateUserPassphrase('nazneen', 'nazneen')).toBe(false);
    expect(validateUserPassphrase('habeeb', 'habeeb')).toBe(false);
    expect(validateUserPassphrase('habeeb', 'wrongpass')).toBe(false);
  });

  it('keeps error feedback gentle without revealing the expected passphrase', () => {
    const lower = GENTLE_PASSPHRASE_ERROR.toLowerCase();
    expect(lower).not.toContain('habeeb');
    expect(lower).not.toContain('nazneen');
  });
});

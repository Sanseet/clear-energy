import { describe, it, expect } from 'vitest';
import { formatPaise } from './money';

describe('formatPaise', () => {
  it('formats a simple amount', () => {
    expect(formatPaise(118000)).toBe('₹1,180');
  });

  it('formats a large amount with Indian digit grouping', () => {
    expect(formatPaise(12345600)).toBe('₹1,23,456');
  });

  it('formats zero', () => {
    expect(formatPaise(0)).toBe('₹0');
  });

  it('rounds down sub-rupee paise (no decimals shown)', () => {
    expect(formatPaise(52299)).toBe('₹523');
  });
});

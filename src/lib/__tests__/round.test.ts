import { describe, it, expect } from 'vitest';
import { distributedRound, RoundedShare } from '../round';

describe('distributedRound', () => {
  it('should round shares to cents', () => {
    const partners = [
      { name: 'Alice', hours: 10, share: 33.333333 },
      { name: 'Bob', hours: 20, share: 66.666666 },
    ];
    const result = distributedRound(partners);
    
    expect(result).toHaveLength(2);
    expect(result[0].roundedShare).toBeCloseTo(33.33, 2);
    expect(result[1].roundedShare).toBeCloseTo(66.67, 2);
  });

  it('should preserve grand total exactly', () => {
    const partners = [
      { name: 'Alice', hours: 10, share: 33.333333 },
      { name: 'Bob', hours: 20, share: 66.666666 },
    ];
    const totalExact = partners.reduce((sum, p) => sum + p.share, 0);
    const result = distributedRound(partners);
    
    const totalRounded = result.reduce((sum, r) => sum + r.roundedShare, 0);
    expect(totalRounded).toBeCloseTo(totalExact, 2);
  });

  it('should handle perfect round numbers', () => {
    const partners = [
      { name: 'Alice', hours: 10, share: 25.0 },
      { name: 'Bob', hours: 30, share: 75.0 },
    ];
    const result = distributedRound(partners);
    
    expect(result[0].roundedShare).toBe(25.0);
    expect(result[1].roundedShare).toBe(75.0);
    
    const totalRounded = result.reduce((sum, r) => sum + r.roundedShare, 0);
    expect(totalRounded).toBe(100.0);
  });

  it('should distribute rounding errors to minimize total difference', () => {
    const partners = [
      { name: 'Avery B.', hours: 22.5, share: 512.345 },
      { name: 'Jordan S.', hours: 18.0, share: 409.876 },
      { name: 'Kai T.', hours: 12.25, share: 312.339 },
    ];
    const totalExact = partners.reduce((sum, p) => sum + p.share, 0);
    const result = distributedRound(partners);
    
    const totalRounded = result.reduce((sum, r) => sum + r.roundedShare, 0);
    expect(totalRounded).toBeCloseTo(totalExact, 2);
    
    // Verify all rounded shares are close to exact shares
    result.forEach((r, i) => {
      expect(r.roundedShare).toBeCloseTo(partners[i].share, 1);
    });
  });

  it('should handle negative differences correctly', () => {
    const partners = [
      { name: 'Alice', hours: 10, share: 33.331 },
      { name: 'Bob', hours: 20, share: 66.664 },
    ];
    const totalExact = partners.reduce((sum, p) => sum + p.share, 0);
    const result = distributedRound(partners);
    
    const totalRounded = result.reduce((sum, r) => sum + r.roundedShare, 0);
    expect(totalRounded).toBeCloseTo(totalExact, 2);
  });

  it('should preserve name and hours in result', () => {
    const partners = [
      { name: 'Alice', hours: 10, share: 50 },
      { name: 'Bob', hours: 20, share: 50 },
    ];
    const result = distributedRound(partners);
    
    expect(result[0].name).toBe('Alice');
    expect(result[0].hours).toBe(10);
    expect(result[1].name).toBe('Bob');
    expect(result[1].hours).toBe(20);
  });

  it('should include exactShare in result', () => {
    const partners = [
      { name: 'Alice', hours: 10, share: 33.333333 },
      { name: 'Bob', hours: 20, share: 66.666666 },
    ];
    const result = distributedRound(partners);
    
    expect(result[0].exactShare).toBe(33.333333);
    expect(result[1].exactShare).toBe(66.666666);
  });

  it('should handle large numbers correctly', () => {
    const partners = [
      { name: 'Alice', hours: 10, share: 1234.567 },
      { name: 'Bob', hours: 20, share: 5678.901 },
    ];
    const totalExact = partners.reduce((sum, p) => sum + p.share, 0);
    const result = distributedRound(partners);
    
    const totalRounded = result.reduce((sum, r) => sum + r.roundedShare, 0);
    expect(totalRounded).toBeCloseTo(totalExact, 2);
  });

  it('should handle many partners with small rounding differences', () => {
    const partners = Array.from({ length: 10 }, (_, i) => ({
      name: `Partner ${i + 1}`,
      hours: 10 + i,
      share: 100.001 + i * 0.001,
    }));
    const totalExact = partners.reduce((sum, p) => sum + p.share, 0);
    const result = distributedRound(partners);
    
    const totalRounded = result.reduce((sum, r) => sum + r.roundedShare, 0);
    expect(totalRounded).toBeCloseTo(totalExact, 2);
  });
});


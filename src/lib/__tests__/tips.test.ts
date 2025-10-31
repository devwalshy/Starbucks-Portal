import { describe, it, expect } from 'vitest';
import { calculateShares, PartnerHours } from '../tips';

describe('calculateShares', () => {
  it('should return empty shares for zero total tips', () => {
    const partners: PartnerHours[] = [
      { name: 'Alice', hours: 10 },
      { name: 'Bob', hours: 20 },
    ];
    const result = calculateShares(0, partners);
    expect(result).toHaveLength(2);
    expect(result[0].roundedShare).toBe(0);
    expect(result[1].roundedShare).toBe(0);
  });

  it('should return empty shares for negative total tips', () => {
    const partners: PartnerHours[] = [{ name: 'Alice', hours: 10 }];
    const result = calculateShares(-100, partners);
    expect(result[0].roundedShare).toBe(0);
  });

  it('should return empty shares for zero total hours', () => {
    const partners: PartnerHours[] = [
      { name: 'Alice', hours: 0 },
      { name: 'Bob', hours: 0 },
    ];
    const result = calculateShares(100, partners);
    expect(result).toHaveLength(2);
    expect(result[0].roundedShare).toBe(0);
    expect(result[1].roundedShare).toBe(0);
  });

  it('should calculate proportional shares correctly', () => {
    const partners: PartnerHours[] = [
      { name: 'Alice', hours: 10 },
      { name: 'Bob', hours: 20 },
      { name: 'Charlie', hours: 20 },
    ];
    const totalTips = 100;
    const result = calculateShares(totalTips, partners);
    
    // Total hours = 50
    // Alice: 10/50 = 20% = $20
    // Bob: 20/50 = 40% = $40
    // Charlie: 20/50 = 40% = $40
    
    const totalRounded = result.reduce((sum, r) => sum + r.roundedShare, 0);
    expect(totalRounded).toBeCloseTo(totalTips, 2);
    expect(result[0].roundedShare).toBeCloseTo(20, 2);
    expect(result[1].roundedShare).toBeCloseTo(40, 2);
    expect(result[2].roundedShare).toBeCloseTo(40, 2);
  });

  it('should ensure totals match exactly after distributed rounding', () => {
    const partners: PartnerHours[] = [
      { name: 'Avery B.', hours: 22.5 },
      { name: 'Jordan S.', hours: 18.0 },
      { name: 'Kai T.', hours: 12.25 },
    ];
    const totalTips = 1234.56;
    const result = calculateShares(totalTips, partners);
    
    const totalRounded = result.reduce((sum, r) => sum + r.roundedShare, 0);
    expect(totalRounded).toBe(totalTips);
  });

  it('should handle fractional hours correctly', () => {
    const partners: PartnerHours[] = [
      { name: 'Alice', hours: 12.25 },
      { name: 'Bob', hours: 18.75 },
    ];
    const totalTips = 100;
    const result = calculateShares(totalTips, partners);
    
    const totalRounded = result.reduce((sum, r) => sum + r.roundedShare, 0);
    expect(totalRounded).toBe(totalTips);
  });

  it('should handle NaN hours by treating them as zero', () => {
    const partners: PartnerHours[] = [
      { name: 'Alice', hours: 10 },
      { name: 'Bob', hours: NaN as unknown as number },
      { name: 'Charlie', hours: 20 },
    ];
    const totalTips = 100;
    const result = calculateShares(totalTips, partners);
    
    // Total hours = 30 (NaN treated as 0)
    const totalRounded = result.reduce((sum, r) => sum + r.roundedShare, 0);
    expect(totalRounded).toBe(totalTips);
    expect(result[1].roundedShare).toBe(0);
  });

  it('should preserve exact shares before rounding', () => {
    const partners: PartnerHours[] = [
      { name: 'Alice', hours: 10 },
      { name: 'Bob', hours: 20 },
    ];
    const totalTips = 100;
    const result = calculateShares(totalTips, partners);
    
    expect(result[0].exactShare).toBeCloseTo(33.333333, 5);
    expect(result[1].exactShare).toBeCloseTo(66.666666, 5);
    expect(result[0].exactShare + result[1].exactShare).toBeCloseTo(100, 2);
  });
});


import { distributedRound, RoundedShare } from './round';

export interface PartnerHours {
  name: string;
  hours: number;
}

export interface TipShare extends RoundedShare {}

export function calculateShares(totalTips: number, partners: PartnerHours[]): TipShare[] {
  if (!Number.isFinite(totalTips) || totalTips <= 0) {
    return partners.map((partner) => ({
      name: partner.name,
      hours: partner.hours,
      exactShare: 0,
      roundedShare: 0,
    }));
  }

  const totalHours = partners.reduce((sum, partner) => sum + (Number.isFinite(partner.hours) ? partner.hours : 0), 0);
  if (totalHours <= 0) {
    return partners.map((partner) => ({
      name: partner.name,
      hours: partner.hours,
      exactShare: 0,
      roundedShare: 0,
    }));
  }

  const baseShares = partners.map((partner) => ({
    name: partner.name,
    hours: partner.hours,
    share: (partner.hours / totalHours) * totalTips,
  }));

  return distributedRound(baseShares);
}

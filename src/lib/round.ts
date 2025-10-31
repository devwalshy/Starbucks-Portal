export interface RoundedShare {
  name: string;
  hours: number;
  exactShare: number;
  roundedShare: number;
}

function roundToCents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function distributedRound(partners: Array<{ name: string; hours: number; share: number }>): RoundedShare[] {
  const rounded = partners.map((partner) => {
    const exactShare = partner.share;
    const scaled = Math.floor(exactShare * 100);
    const roundedShare = scaled / 100;
    const fractional = exactShare * 100 - scaled;
    return {
      name: partner.name,
      hours: partner.hours,
      exactShare,
      roundedShare,
      fractional,
    };
  });

  const totalExact = partners.reduce((sum, partner) => sum + partner.share, 0);
  const totalRounded = rounded.reduce((sum, partner) => sum + partner.roundedShare, 0);
  let centsToDistribute = Math.round((roundToCents(totalExact) - roundToCents(totalRounded)) * 100);

  if (centsToDistribute === 0) {
    return rounded.map(({ fractional, ...rest }) => rest);
  }

  const sorted = [...rounded].sort((a, b) => {
    if (centsToDistribute > 0) {
      return b.fractional - a.fractional;
    }
    return a.fractional - b.fractional;
  });

  let index = 0;
  while (centsToDistribute !== 0 && sorted.length > 0) {
    const target = sorted[index % sorted.length];
    target.roundedShare += centsToDistribute > 0 ? 0.01 : -0.01;
    centsToDistribute += centsToDistribute > 0 ? -1 : 1;
    index += 1;
  }

  return rounded.map(({ fractional, ...rest }) => ({
    ...rest,
    roundedShare: roundToCents(rest.roundedShare),
  }));
}

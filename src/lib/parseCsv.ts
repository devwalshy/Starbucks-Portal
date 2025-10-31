export interface ParsedPartner {
  name: string;
  hours: number;
}

export function parseCsv(text: string): ParsedPartner[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, hours] = line.split(',');
      return {
        name: (name ?? '').trim(),
        hours: Number.parseFloat((hours ?? '0').trim()),
      };
    })
    .filter((row) => row.name.length > 0 && Number.isFinite(row.hours));
}

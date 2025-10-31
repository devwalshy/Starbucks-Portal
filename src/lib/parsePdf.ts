import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
// eslint-disable-next-line import/no-unresolved
import pdfWorker from 'pdfjs-dist/build/pdf.worker?url';

GlobalWorkerOptions.workerSrc = pdfWorker;

export interface ParsedPartner {
  name: string;
  hours: number;
}

async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

function normalizeLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function extractPartners(lines: string[]): ParsedPartner[] {
  const results: ParsedPartner[] = [];
  const seen = new Set<string>();
  const candidatePattern = /^(?<name>[A-Za-z'\-\.\s]+?)\s+(?<hours>\d{1,3}(?:\.\d{1,2})?)$/;
  const inlinePattern = /(?<name>[A-Za-z'\-\.\s]+?)\s+(?<hours>\d{1,3}(?:\.\d{1,2})?)(?:\s|$)/g;

  for (const line of lines) {
    const directMatch = candidatePattern.exec(line);
    if (directMatch) {
      const name = directMatch.groups?.name?.trim() ?? '';
      const hours = Number.parseFloat(directMatch.groups?.hours ?? '0');
      if (name && Number.isFinite(hours) && hours >= 0) {
        const key = `${name.toLowerCase()}-${hours}`;
        if (!seen.has(key)) {
          seen.add(key);
          results.push({ name, hours });
        }
      }
      continue;
    }

    let inlineMatch: RegExpExecArray | null;
    // eslint-disable-next-line no-cond-assign
    while ((inlineMatch = inlinePattern.exec(line)) !== null) {
      const name = inlineMatch.groups?.name?.trim() ?? '';
      const hours = Number.parseFloat(inlineMatch.groups?.hours ?? '0');
      if (name && Number.isFinite(hours) && hours >= 0 && name.split(' ').length <= 4) {
        const key = `${name.toLowerCase()}-${hours}`;
        if (!seen.has(key)) {
          seen.add(key);
          results.push({ name, hours });
        }
      }
    }
  }

  return results;
}

export async function parsePdf(file: File): Promise<{ partners: ParsedPartner[] }> {
  const data = await readFileAsArrayBuffer(file);
  const pdf = await getDocument({ data }).promise;

  let text = '';
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ');
    text += `\n${pageText}`;
  }

  const lines = normalizeLines(text);
  const partners = extractPartners(lines);

  return { partners };
}

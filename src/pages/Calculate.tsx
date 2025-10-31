import { useEffect, useMemo, useState } from 'react';
import DataTable, { PartnerRow } from '../components/DataTable';
import TipSummary from '../components/TipSummary';
import { calculateShares } from '../lib/tips';
import { loadPartners, saveCalculation, loadLastCalculation } from '../lib/storage';

interface ValidationResult {
  message: string;
  predicate: (row: PartnerRow) => boolean;
}

const validators: ValidationResult[] = [
  {
    message: 'Missing hours',
    predicate: (row) => !Number.isFinite(row.hours) || row.hours === 0,
  },
  {
    message: 'Hours cannot be negative',
    predicate: (row) => row.hours < 0,
  },
];

function toRows(partners: { name: string; hours: number }[]): PartnerRow[] {
  return partners.map((partner, index) => ({
    id: `${partner.name}-${index}`,
    name: partner.name,
    hours: partner.hours,
  }));
}

function downloadCsv(rows: Array<{ name: string; hours: number; tip: number }>): void {
  const header = 'name,hours,tip';
  const body = rows.map((row) => `${row.name},${row.hours.toFixed(2)},${row.tip.toFixed(2)}`).join('\n');
  const csv = `${header}\n${body}`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'tip-distribution.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export default function Calculate(): JSX.Element {
  const [totalTips, setTotalTips] = useState<number>(() => loadLastCalculation()?.totalTips ?? 0);
  const [rows, setRows] = useState<PartnerRow[]>(() => toRows(loadPartners()));
  const [notes, setNotes] = useState<string | null>(null);

  useEffect(() => {
    setRows(toRows(loadPartners()));
  }, []);

  const totalHours = useMemo(() => rows.reduce((sum, row) => sum + (Number.isFinite(row.hours) ? row.hours : 0), 0), [rows]);

  const results = useMemo(() => {
    const shares = calculateShares(totalTips, rows.map((row) => ({ name: row.name, hours: row.hours })));
    return rows.map((row, index) => ({
      ...row,
      tip: shares[index]?.roundedShare ?? 0,
      exact: shares[index]?.exactShare ?? 0,
      validation: validators.find((validator) => validator.predicate(row))?.message,
    }));
  }, [rows, totalTips]);

  const totalRounded = results.reduce((sum, row) => sum + (row.tip ?? 0), 0);

  const anomalies: string[] = [];
  if (totalTips > 0 && Math.abs(totalRounded - totalTips) > 0.01) {
    anomalies.push('Rounded totals differ from input tips.');
  }
  if (totalTips < totalHours * 2 && totalTips !== 0) {
    anomalies.push('Total tips appear low compared to hours. Double check values.');
  }
  if (totalTips > totalHours * 20) {
    anomalies.push('Total tips appear unusually high.');
  }

  const handleSave = () => {
    const payload = results.map((row) => ({ name: row.name, hours: row.hours, tip: row.tip ?? 0 }));
    saveCalculation({
      totalTips,
      partners: payload,
      generatedAt: new Date().toISOString(),
    });
    setNotes('Saved for quick access on the Me page.');
  };

  const handlePrint = () => window.print();

  return (
    <main className="container">
      <section className="card">
        <h1 style={{ marginTop: 0 }}>Calculate tips</h1>
        <label htmlFor="totalTips">Total weekly tips</label>
        <input
          id="totalTips"
          type="number"
          inputMode="decimal"
          min={0}
          value={totalTips || ''}
          onChange={(event) => setTotalTips(Number.parseFloat(event.target.value) || 0)}
        />
        {anomalies.length > 0 && (
          <ul style={{ color: '#b91c1c', marginTop: '1rem' }}>
            {anomalies.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.5rem' }} className="no-print">
          <button className="primary-button" type="button" onClick={handleSave}>
            Save results
          </button>
          <button className="secondary-button" type="button" onClick={() => downloadCsv(results)}>
            Export CSV
          </button>
          <button className="secondary-button" type="button" onClick={handlePrint}>
            Print view
          </button>
        </div>
        {notes && (
          <p role="status" style={{ color: '#065f46', marginTop: '1rem' }}>
            {notes}
          </p>
        )}
      </section>

      <section className="card" style={{ marginTop: '1.5rem' }}>
        <header>
          <h2 style={{ marginTop: 0 }}>Distribution</h2>
          <p style={{ color: '#4b5563' }}>{rows.length} partners</p>
        </header>
        <DataTable
          rows={results.map((row) => ({
            ...row,
            tip: row.tip,
            validation: row.validation ?? undefined,
          }))}
          showTip
        />
        <TipSummary totalTips={totalTips} totalHours={totalHours} />
      </section>
    </main>
  );
}

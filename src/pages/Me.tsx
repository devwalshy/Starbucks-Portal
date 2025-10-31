import { useMemo } from 'react';
import { loadLastCalculation, loadSettings } from '../lib/storage';

export default function Me(): JSX.Element {
  const calculation = loadLastCalculation();
  const { baristaName } = loadSettings();

  const myShare = useMemo(() => {
    if (!calculation || !baristaName) return null;
    return calculation.partners.find((partner) => partner.name.toLowerCase() === baristaName.toLowerCase()) ?? null;
  }, [calculation, baristaName]);

  return (
    <main className="container">
      <section className="card">
        <h1 style={{ marginTop: 0 }}>My weekly tips</h1>
        {!calculation && <p>No calculations saved yet. Have your manager run a distribution first.</p>}
        {calculation && !baristaName && (
          <p>Set your name in Settings to see your personalized share.</p>
        )}
        {calculation && baristaName && !myShare && (
          <p>
            We could not find <strong>{baristaName}</strong> in the latest distribution. Double check the spelling or ask your
            manager to update the roster.
          </p>
        )}
        {calculation && myShare && (
          <div style={{ display: 'grid', gap: '1rem' }}>
            <p>
              Last updated <time dateTime={calculation.generatedAt}>{new Date(calculation.generatedAt).toLocaleString()}</time>
            </p>
            <div className="card" style={{ background: '#ecfdf5', borderColor: '#047857' }}>
              <h2 style={{ marginTop: 0 }}>{myShare.name}</h2>
              <p style={{ fontSize: '2rem', margin: '0.5rem 0 0', fontWeight: 700 }}>${myShare.tip.toFixed(2)}</p>
              <p style={{ margin: '0.5rem 0 0', color: '#047857' }}>for {myShare.hours.toFixed(2)} hours</p>
            </div>
            <p style={{ color: '#4b5563' }}>
              Your store distributed <strong>${calculation.totalTips.toFixed(2)}</strong> across{' '}
              {calculation.partners.length} partners. Keep this page bookmarked for quick reference.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

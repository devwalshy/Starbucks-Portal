interface TipSummaryProps {
  totalTips: number;
  totalHours: number;
}

export default function TipSummary({ totalTips, totalHours }: TipSummaryProps): JSX.Element {
  return (
    <div className="card" style={{ marginTop: '1.5rem' }}>
      <h2 style={{ marginTop: 0 }}>Summary</h2>
      <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        <div>
          <dt style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#4b5563' }}>Total Tips</dt>
          <dd style={{ margin: '0.5rem 0 0', fontWeight: 600 }}>${totalTips.toFixed(2)}</dd>
        </div>
        <div>
          <dt style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#4b5563' }}>Total Hours</dt>
          <dd style={{ margin: '0.5rem 0 0', fontWeight: 600 }}>{totalHours.toFixed(2)}</dd>
        </div>
      </dl>
    </div>
  );
}

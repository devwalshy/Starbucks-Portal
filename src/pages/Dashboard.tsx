import { useMemo } from 'react';
import { loadLastCalculation } from '../lib/storage';

interface RollupCardProps {
  title: string;
  value: string;
  hint?: string;
}

function RollupCard({ title, value, hint }: RollupCardProps): JSX.Element {
  return (
    <div className="card" style={{ background: '#ffffff' }}>
      <p style={{ margin: 0, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.08em', color: '#6b7280' }}>
        {title}
      </p>
      <p style={{ fontSize: '1.75rem', margin: '0.5rem 0 0', fontWeight: 700 }}>{value}</p>
      {hint && <p style={{ margin: '0.5rem 0 0', color: '#6b7280' }}>{hint}</p>}
    </div>
  );
}

export default function Dashboard(): JSX.Element {
  const calculation = loadLastCalculation();

  const metrics = useMemo(() => {
    if (!calculation) {
      return {
        stores: 1,
        totalTips: 0,
        partnerCount: 0,
        anomalies: ['Awaiting first upload'],
      };
    }

    const averageTip = calculation.partners.length
      ? calculation.partners.reduce((sum, partner) => sum + partner.tip, 0) / calculation.partners.length
      : 0;

    const highVariance = calculation.partners.filter((partner) => partner.tip > averageTip * 1.5);

    return {
      stores: 1,
      totalTips: calculation.totalTips,
      partnerCount: calculation.partners.length,
      anomalies: highVariance.map((partner) => `${partner.name} received ${partner.tip.toFixed(2)}`),
    };
  }, [calculation]);

  return (
    <main className="container">
      <section className="card">
        <h1 style={{ marginTop: 0 }}>District dashboard (mock)</h1>
        <p>
          Monitor store-level performance and anomalies. Data is based on the most recent calculation saved in this browser and
          does not leave the device.
        </p>
      </section>

      <section style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '1.5rem' }}>
        <RollupCard title="Stores reporting" value={`${metrics.stores}`} hint="Mocked for demo" />
        <RollupCard title="Tips processed" value={`$${metrics.totalTips.toFixed(2)}`} />
        <RollupCard title="Partners covered" value={`${metrics.partnerCount}`} />
      </section>

      <section className="card" style={{ marginTop: '1.5rem' }}>
        <h2 style={{ marginTop: 0 }}>Anomalies</h2>
        {metrics.anomalies.length === 0 && <p>Nothing unusual to report.</p>}
        {metrics.anomalies.length > 0 && (
          <ul>
            {metrics.anomalies.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

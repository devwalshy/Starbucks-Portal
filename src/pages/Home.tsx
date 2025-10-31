import { Link } from 'react-router-dom';
import RoleGate from '../components/RoleGate';

export default function Home(): JSX.Element {
  return (
    <main className="container">
      <RoleGate />
      <section className="card">
        <h1 style={{ marginTop: 0 }}>Welcome to the Partner Tips Portal</h1>
        <p>
          Upload your weekly tip reports, verify partner hours, and calculate equitable distributions in just a few clicks. The
          portal runs entirely in your browser for privacy.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.5rem' }}>
          <Link className="primary-button" to="/upload">
            Upload payroll report
          </Link>
          <Link className="secondary-button" to="/calculate">
            Calculate tips
          </Link>
          <Link className="secondary-button" to="/me">
            View my tips
          </Link>
        </div>
      </section>
    </main>
  );
}

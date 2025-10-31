import { HashRouter, NavLink } from 'react-router-dom';
import AppRouter from './router';
import NoticeBanner from './components/NoticeBanner';

function Navigation(): JSX.Element {
  const links = [
    { to: '/', label: 'Home' },
    { to: '/upload', label: 'Upload' },
    { to: '/calculate', label: 'Calculate' },
    { to: '/me', label: 'Me' },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/settings', label: 'Settings' },
  ];

  return (
    <nav className="no-print" aria-label="Primary">
      <div className="container" style={{ paddingBottom: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, fontSize: '1.2rem', color: '#00704a' }}>Partner Tips Portal</span>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                style={({ isActive }) => ({
                  color: isActive ? '#00704a' : '#1f2933',
                  textDecoration: isActive ? 'underline' : 'none',
                  fontWeight: 600,
                })}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default function App(): JSX.Element {
  return (
    <HashRouter>
      <NoticeBanner />
      <Navigation />
      <AppRouter />
    </HashRouter>
  );
}

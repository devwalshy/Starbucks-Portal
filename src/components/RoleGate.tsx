import { useEffect, useState } from 'react';
import { loadSettings } from '../lib/storage';

type Role = 'barista' | 'manager' | 'district';

const ROLE_KEY = 'sbx-role';

function loadRole(): Role {
  const stored = localStorage.getItem(ROLE_KEY) as Role | null;
  return stored ?? 'barista';
}

function saveRole(role: Role): void {
  localStorage.setItem(ROLE_KEY, role);
}

interface RoleGateProps {
  onRoleChange?: (role: Role) => void;
}

export default function RoleGate({ onRoleChange }: RoleGateProps): JSX.Element {
  const [role, setRole] = useState<Role>(() => loadRole());
  const settings = loadSettings();

  useEffect(() => {
    onRoleChange?.(role);
  }, [role, onRoleChange]);

  return (
    <div className="card" style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <label htmlFor="role">Select your role</label>
        <select
          id="role"
          value={role}
          onChange={(event) => {
            const nextRole = event.target.value as Role;
            setRole(nextRole);
            saveRole(nextRole);
          }}
        >
          <option value="barista">Barista</option>
          <option value="manager">Store Manager</option>
          <option value="district">District</option>
        </select>
        {settings.baristaName && (
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#4b5563' }}>
            Personalized for <strong>{settings.baristaName}</strong>
          </p>
        )}
      </div>
    </div>
  );
}

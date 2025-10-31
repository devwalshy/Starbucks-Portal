import { useMemo } from 'react';
import clsx from 'clsx';

export interface PartnerRow {
  id: string;
  name: string;
  hours: number;
  tip?: number;
  validation?: string;
}

interface DataTableProps {
  rows: PartnerRow[];
  editable?: boolean;
  showTip?: boolean;
  onChange?: (id: string, field: 'name' | 'hours', value: string) => void;
}

export default function DataTable({ rows, editable = false, showTip = false, onChange }: DataTableProps): JSX.Element {
  const headings = useMemo(() => {
    const base = ['Partner name', 'Hours'];
    if (showTip) base.push('Tip Share');
    return base;
  }, [showTip]);

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                {editable ? (
                  <input
                    aria-label={`Name for row ${row.id}`}
                    value={row.name}
                    onChange={(event) => onChange?.(row.id, 'name', event.target.value)}
                  />
                ) : (
                  row.name
                )}
              </td>
              <td>
                {editable ? (
                  <input
                    aria-label={`Hours for ${row.name}`}
                    inputMode="decimal"
                    value={Number.isFinite(row.hours) ? row.hours : ''}
                    onChange={(event) => onChange?.(row.id, 'hours', event.target.value)}
                  />
                ) : (
                  row.hours.toFixed(2)
                )}
                {row.validation && (
                  <div style={{ color: '#b91c1c', fontSize: '0.8rem', marginTop: '0.25rem' }}>{row.validation}</div>
                )}
              </td>
              {showTip && (
                <td className={clsx({ 'tip-cell': true })}>{row.tip?.toFixed(2)}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

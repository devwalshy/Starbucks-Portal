import { useCallback, useMemo, useState } from 'react';
import DataTable, { PartnerRow } from '../components/DataTable';
import FileDrop from '../components/FileDrop';
import { parsePdf } from '../lib/parsePdf';
import { parseCsv } from '../lib/parseCsv';
import { loadPartners, savePartners, loadSettings } from '../lib/storage';
import { parseWithAzure } from '../lib/azureProxy';
import { parseWithAzureSDK } from '../lib/azureDocIntel';

function createRowId(name: string, index: number): string {
  return `${name}-${index}-${Date.now()}`;
}

function partnersToRows(partners: { name: string; hours: number }[]): PartnerRow[] {
  return partners.map((partner, index) => ({
    id: createRowId(partner.name || 'partner', index),
    name: partner.name,
    hours: partner.hours,
  }));
}

function rowsToPartners(rows: PartnerRow[]): { name: string; hours: number }[] {
  return rows.map((row) => ({
    name: row.name.trim(),
    hours: Number.isFinite(row.hours) ? Number(row.hours) : 0,
  }));
}

export default function Upload(): JSX.Element {
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<PartnerRow[]>(() => partnersToRows(loadPartners()));
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isParsing, setParsing] = useState(false);
  const { azureProxyUrl } = loadSettings();
  const hasAzureSDK = 
    !!import.meta.env.VITE_AZURE_DOCUMENT_INTELLIGENCE_KEY && 
    !!import.meta.env.VITE_AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT;

  const handleFile = useCallback((selected: File) => {
    setFile(selected);
    setStatus(`Selected ${selected.name}`);
    setError(null);
  }, []);

  const save = useCallback((updatedRows: PartnerRow[], message?: string) => {
    savePartners(rowsToPartners(updatedRows));
    setStatus(message ?? 'Saved partners to device');
  }, []);

  const parseLocally = useCallback(async () => {
    if (!file) {
      setError('Select a PDF or CSV file to parse.');
      return;
    }

    setParsing(true);
    setError(null);
    try {
      if (file.type === 'text/csv' || file.name.toLowerCase().endsWith('.csv')) {
        const text = await file.text();
        const partners = parseCsv(text);
        const parsedRows = partnersToRows(partners);
        setRows(parsedRows);
        save(parsedRows, `Loaded ${parsedRows.length} partners from CSV`);
      } else {
        const { partners } = await parsePdf(file);
        const parsedRows = partnersToRows(partners);
        setRows(parsedRows);
        save(parsedRows, `Parsed ${parsedRows.length} partners from PDF`);
      }
    } catch (parseError) {
      setError(parseError instanceof Error ? parseError.message : 'Unable to parse file.');
    } finally {
      setParsing(false);
    }
  }, [file, save]);

  const parseViaAzure = useCallback(async () => {
    if (!file) {
      setError('Select a file before parsing with Azure.');
      return;
    }
    setParsing(true);
    setError(null);
    try {
      const { partners } = await parseWithAzure(file);
      const parsedRows = partnersToRows(partners);
      setRows(parsedRows);
      save(parsedRows, `Received ${parsedRows.length} partners from Azure Document Intelligence`);
    } catch (proxyError) {
      setError(proxyError instanceof Error ? proxyError.message : 'Azure proxy failed.');
    } finally {
      setParsing(false);
    }
  }, [file, save]);

  const parseViaAzureSDK = useCallback(async () => {
    if (!file) {
      setError('Select a file before parsing with Azure SDK.');
      return;
    }
    setParsing(true);
    setError(null);
    try {
      const { partners, meta } = await parseWithAzureSDK(file);
      const parsedRows = partnersToRows(partners);
      setRows(parsedRows);
      const sourceLabel = meta.source === 'mock' ? ' (mock data)' : '';
      save(parsedRows, `Received ${parsedRows.length} partners from Azure Document Intelligence${sourceLabel}`);
    } catch (sdkError) {
      setError(sdkError instanceof Error ? sdkError.message : 'Azure SDK parsing failed.');
    } finally {
      setParsing(false);
    }
  }, [file, save]);

  const handleRowChange = useCallback(
    (id: string, field: 'name' | 'hours', value: string) => {
      setRows((current) => {
        const next = current.map((row) =>
          row.id === id
            ? {
                ...row,
                [field]: field === 'hours' ? Number.parseFloat(value) || 0 : value,
              }
            : row,
        );
        save(next);
        return next;
      });
    },
    [save],
  );

  const addRow = () => {
    setRows((current) => {
      const next = [
        ...current,
        {
          id: createRowId('new', current.length),
          name: '',
          hours: 0,
        },
      ];
      save(next);
      return next;
    });
  };

  const summary = useMemo(() => {
    const totalHours = rows.reduce((sum, row) => sum + (Number.isFinite(row.hours) ? row.hours : 0), 0);
    return {
      count: rows.length,
      totalHours,
    };
  }, [rows]);

  return (
    <main className="container">
      <div className="card">
        <h1 style={{ marginTop: 0 }}>Upload payroll data</h1>
        <p>Use your weekly PDF or CSV export to auto-populate partner hours. Edit as needed before calculating tips.</p>
        <FileDrop onFileAccepted={handleFile} accept=".pdf,.csv,application/pdf,text/csv" />
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
          <button className="primary-button" type="button" onClick={parseLocally} disabled={isParsing}>
            Parse locally (recommended)
          </button>
          {hasAzureSDK && (
            <button
              className="secondary-button"
              type="button"
              onClick={parseViaAzureSDK}
              disabled={isParsing}
            >
              Parse with Azure SDK
            </button>
          )}
          {azureProxyUrl && (
            <button
              className="secondary-button"
              type="button"
              onClick={parseViaAzure}
              disabled={isParsing}
            >
              Parse with Azure (via proxy)
            </button>
          )}
          <button className="secondary-button" type="button" onClick={addRow}>
            Add partner
          </button>
        </div>
        {status && (
          <p role="status" style={{ color: '#065f46', marginTop: '1rem' }}>
            {status}
          </p>
        )}
        {error && (
          <p role="alert" style={{ color: '#b91c1c', marginTop: '1rem' }}>
            {error}
          </p>
        )}
      </div>

      <section className="card" style={{ marginTop: '1.5rem' }}>
        <header>
          <h2 style={{ marginTop: 0 }}>Partner hours</h2>
          <p style={{ color: '#4b5563' }}>{summary.count} partners · {summary.totalHours.toFixed(2)} hours</p>
        </header>
        <DataTable rows={rows} editable onChange={handleRowChange} />
      </section>
    </main>
  );
}

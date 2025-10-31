import { useState, type FormEvent } from 'react';
import { loadSettings, saveSettings, resetSettings } from '../lib/storage';

export default function Settings(): JSX.Element {
  const [form, setForm] = useState(() => loadSettings());
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveSettings(form);
    setStatus('Settings saved.');
  };

  const handleReset = () => {
    const defaults = resetSettings();
    setForm(defaults);
    setStatus('Restored default settings.');
  };

  return (
    <main className="container">
      <section className="card">
        <h1 style={{ marginTop: 0 }}>Settings</h1>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <label htmlFor="azureProxyUrl">Azure proxy URL</label>
            <input
              id="azureProxyUrl"
              type="url"
              placeholder="https://your-function.azurewebsites.net/api/parse"
              value={form.azureProxyUrl}
              onChange={(event) => setForm((current) => ({ ...current, azureProxyUrl: event.target.value }))}
            />
            <p style={{ color: '#4b5563', fontSize: '0.85rem', marginTop: '0.5rem' }}>
              Provide a URL to your serverless proxy that calls Azure Document Intelligence. The proxy should accept a file
              upload and return{' '}
              <code>{'{ partners: [{ name, hours }], meta: { source: "azure-document-intelligence" } }'}</code>.
            </p>
          </div>

          <div>
            <label htmlFor="baristaName">Barista name</label>
            <input
              id="baristaName"
              type="text"
              placeholder="e.g. Alex Johnson"
              value={form.baristaName}
              onChange={(event) => setForm((current) => ({ ...current, baristaName: event.target.value }))}
            />
            <p style={{ color: '#4b5563', fontSize: '0.85rem', marginTop: '0.5rem' }}>
              Used on the Me page to highlight your personal share after your manager saves a calculation.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button className="primary-button" type="submit">
              Save
            </button>
            <button className="secondary-button" type="button" onClick={handleReset}>
              Reset to defaults
            </button>
          </div>
        </form>
        {status && (
          <p role="status" style={{ color: '#065f46', marginTop: '1rem' }}>
            {status}
          </p>
        )}
      </section>
    </main>
  );
}

export default function NoticeBanner(): JSX.Element {
  return (
    <div
      role="status"
      className="no-print"
      style={{
        background: '#0f5132',
        color: 'white',
        padding: '0.75rem 1.5rem',
        fontSize: '0.95rem',
      }}
    >
      Uses optional Azure Document Intelligence via a user-provided proxy for on-demand parsing only. No training occurs on user
      data. When no proxy is set, parsing happens locally in your browser.
    </div>
  );
}

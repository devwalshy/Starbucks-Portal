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
      This tool processes documents via <strong>Microsoft Azure Document Intelligence</strong> for text extraction only.{' '}
      <strong>No training occurs on user data.</strong> Data is handled transiently for session-based calculation.
    </div>
  );
}

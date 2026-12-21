export default function LoadingSpinner({ size = 32, message = '' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, gap: 12 }}>
      <div style={{
        width: size, height: size, borderRadius: '50%',
        border: `3px solid var(--color-border)`,
        borderTopColor: 'var(--color-secondary)',
        animation: 'spin 0.7s linear infinite',
      }} />
      {message && <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{message}</span>}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

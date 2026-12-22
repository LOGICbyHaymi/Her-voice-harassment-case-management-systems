import { Inbox } from 'lucide-react'

export default function EmptyState({ title = 'No records found', message = '', icon }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '48px 24px', textAlign: 'center',
      color: 'var(--color-text-muted)',
    }}>
      <div style={{ marginBottom: 16, opacity: 0.5 }}>
        {icon || <Inbox size={48} />}
      </div>
      <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 6 }}>{title}</div>
      {message && <div style={{ fontSize: 13, color: 'var(--color-text-muted)', maxWidth: 320 }}>{message}</div>}
    </div>
  )
}

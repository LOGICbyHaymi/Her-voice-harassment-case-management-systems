import { X } from 'lucide-react'

export default function Modal({ title, children, onClose, maxWidth = 540 }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.45)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 16,
    }} onClick={onClose}>
      <div style={{
        background: '#fff', borderRadius: 16, width: '100%', maxWidth,
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto',
      }} onClick={e => e.stopPropagation()}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px', borderBottom: '1px solid var(--color-border)',
        }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-primary)' }}>{title}</h2>
          <button onClick={onClose} style={{
            background: 'var(--color-bg)', border: 'none', cursor: 'pointer',
            borderRadius: 8, padding: 6, display: 'flex', color: 'var(--color-text-secondary)',
          }}>
            <X size={18} />
          </button>
        </div>
        <div style={{ padding: '24px' }}>{children}</div>
      </div>
    </div>
  )
}

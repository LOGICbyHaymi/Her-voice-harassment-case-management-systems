import { useEffect } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000)
    return () => clearTimeout(t)
  }, [onClose])

  const isSuccess = type === 'success'
  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
      display: 'flex', alignItems: 'center', gap: 10,
      background: isSuccess ? '#dcfce7' : '#fee2e2',
      border: `1px solid ${isSuccess ? '#16a34a' : '#dc2626'}40`,
      color: isSuccess ? '#15803d' : '#b91c1c',
      borderRadius: 10, padding: '12px 16px',
      boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
      fontSize: 14, fontWeight: 500, maxWidth: 360,
    }}>
      {isSuccess ? <CheckCircle size={18} /> : <XCircle size={18} />}
      <span style={{ flex: 1 }}>{message}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex', padding: 2 }}>
        <X size={16} />
      </button>
    </div>
  )
}

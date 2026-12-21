import { getStatusMeta } from '../utils/helpers'

export default function StatusBadge({ status }) {
  const meta = getStatusMeta(status)
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '3px 10px',
      borderRadius: '999px',
      fontSize: '11px',
      fontWeight: 600,
      letterSpacing: '0.03em',
      color: meta.color,
      background: meta.bg,
      border: `1px solid ${meta.color}30`,
      whiteSpace: 'nowrap',
    }}>
      {meta.label}
    </span>
  )
}

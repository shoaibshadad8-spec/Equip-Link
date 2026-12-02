import { STATUS } from '../store.js'

export const money = (n) => `${Number(n).toLocaleString('en-US')} ج.م`
export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })
export const fmtDateTime = (iso) =>
  new Date(iso).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })

export function StatusBadge({ status }) {
  const s = STATUS[status]
  return <span className={`badge badge-${s.tone}`}>{s.label}</span>
}

export function CompanyDot({ company, size = 28 }) {
  return (
    <span className="dot" style={{ background: company.color, width: size, height: size, fontSize: size * 0.55 }}>
      {company.emoji}
    </span>
  )
}

export function Empty({ icon = '📭', title, children }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  )
}

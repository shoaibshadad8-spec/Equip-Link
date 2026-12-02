import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDB } from '../DBContext.jsx'
import { categoryOf, nextActions } from '../store.js'
import { CompanyDot, Empty, StatusBadge, fmtDate, money } from '../components/ui.jsx'

export default function Requests() {
  const { db, company } = useDB()
  const [tab, setTab] = useState('incoming')

  const incoming = db.rentals.filter((r) => r.ownerId === company.id)
  const outgoing = db.rentals.filter((r) => r.renterId === company.id)
  const list = tab === 'incoming' ? incoming : outgoing
  const newCount = incoming.filter((r) => r.status === 'pending').length

  return (
    <>
      <div className="page-head">
        <div>
          <h1>الطلبات</h1>
          <p className="muted">كمؤجّر (واردة) وكمستأجر (صادرة)</p>
        </div>
      </div>

      <div className="tabs">
        <button className={tab === 'incoming' ? 'on' : ''} onClick={() => setTab('incoming')}>
          الواردة <span className="tab-n">{incoming.length}</span>
          {newCount > 0 && <span className="count">{newCount} جديد</span>}
        </button>
        <button className={tab === 'outgoing' ? 'on' : ''} onClick={() => setTab('outgoing')}>
          الصادرة <span className="tab-n">{outgoing.length}</span>
        </button>
      </div>

      {list.length === 0 ? (
        tab === 'incoming'
          ? <Empty icon="📥" title="مفيش طلبات واردة">لما شركة تانية تطلب معدة من معداتك هتظهر هنا.</Empty>
          : <Empty icon="📤" title="مفيش طلبات صادرة"><Link className="link" to="/market">تصفّح السوق</Link> واطلب معدة.</Empty>
      ) : (
        <div className="rows">
          {list.map((r) => <Row key={r.id} rental={r} incoming={tab === 'incoming'} />)}
        </div>
      )}
    </>
  )
}

function Row({ rental, incoming }) {
  const { company, getEquipment, getCompany, act } = useDB()
  const [error, setError] = useState('')
  const eq = getEquipment(rental.equipmentId)
  const other = getCompany(incoming ? rental.renterId : rental.ownerId)
  const quick = nextActions(rental, company.id).filter((a) => rental.status === 'pending')

  const run = (key) => {
    const res = act(rental.id, key)
    if (!res.ok) setError(res.error)
  }

  return (
    <div className="card row">
      <div className="row-icon">{categoryOf(eq.category).emoji}</div>
      <div className="row-main">
        <div className="row-title">
          <Link to={`/rentals/${rental.id}`}>{eq.name}</Link>
          <span className="rid">{rental.id}</span>
        </div>
        <div className="row-sub">
          <span><CompanyDot company={other} size={18} /> {incoming ? 'من' : 'إلى'} {other.name}</span>
          <span>📅 {fmtDate(rental.startDate)} · {rental.days} يوم</span>
          <strong>{money(rental.total)}</strong>
        </div>
        {error && <p className="error">{error}</p>}
      </div>
      <div className="row-side">
        <StatusBadge status={rental.status} />
        <div className="row-actions">
          {incoming && quick.map((a) => (
            <button key={a.key} className={`btn btn-sm ${a.tone === 'danger' ? 'btn-danger' : 'btn-primary'}`} onClick={() => run(a.key)}>
              {a.key === 'accept' ? 'قبول' : 'رفض'}
            </button>
          ))}
          <Link to={`/rentals/${rental.id}`} className="btn btn-sm">التفاصيل</Link>
        </div>
      </div>
    </div>
  )
}

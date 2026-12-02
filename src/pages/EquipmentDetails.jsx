import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDB } from '../DBContext.jsx'
import { categoryOf } from '../store.js'
import { CompanyDot, Empty, money } from '../components/ui.jsx'

const today = () => new Date().toISOString().slice(0, 10)

export default function EquipmentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { db, company, getEquipment, getCompany, isBusy, requestRental } = useDB()
  const [days, setDays] = useState(3)
  const [startDate, setStartDate] = useState(today())
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const item = getEquipment(id)
  if (!item) {
    return <Empty icon="❓" title="المعدة دي مش موجودة"><Link to="/market" className="link">الرجوع للسوق</Link></Empty>
  }

  const owner = getCompany(item.ownerId)
  const cat = categoryOf(item.category)
  const mine = item.ownerId === company.id
  const busy = isBusy(item.id)
  const myPending = db.rentals.find(
    (r) => r.equipmentId === item.id && r.renterId === company.id && r.status === 'pending'
  )
  const total = (Number(days) || 0) * item.pricePerDay

  const submit = (e) => {
    e.preventDefault()
    const res = requestRental({ equipmentId: item.id, days, startDate, note })
    if (!res.ok) return setError(res.error)
    navigate(`/rentals/${res.id}`)
  }

  return (
    <>
      <Link to="/market" className="link back">→ الرجوع للسوق</Link>
      <div className="detail">
        <section className="card detail-main">
          <div className="detail-hero">{cat.emoji}</div>
          <span className="eq-cat">{cat.label}</span>
          <h1>{item.name}</h1>
          <p className="desc">{item.description || 'لا يوجد وصف.'}</p>
          <dl className="facts">
            <div><dt>المالك</dt><dd><CompanyDot company={owner} size={22} /> {owner.name}</dd></div>
            <div><dt>الموقع</dt><dd>📍 {item.city}</dd></div>
            <div><dt>السعر</dt><dd>{money(item.pricePerDay)} / يوم</dd></div>
            <div>
              <dt>الحالة</dt>
              <dd><span className={`badge ${busy ? 'badge-bad' : 'badge-ok'}`}>{busy ? 'مؤجّرة حالياً' : 'متاحة'}</span></dd>
            </div>
          </dl>
        </section>

        <aside className="card detail-side">
          {mine ? (
            <>
              <h2>دي معدة شركتك</h2>
              <p className="muted">مينفعش تستأجر معدتك. بدّل للشركة التانية من الأعلى عشان تجرّب الطلب.</p>
              <Link to="/my-equipment" className="btn btn-block">الذهاب إلى معداتي</Link>
            </>
          ) : myPending ? (
            <>
              <h2>طلبك قيد المراجعة</h2>
              <p className="muted">أرسلت طلب إيجار لهذه المعدة وبانتظار رد {owner.name}.</p>
              <Link to={`/rentals/${myPending.id}`} className="btn btn-block">متابعة الطلب</Link>
            </>
          ) : (
            <form onSubmit={submit}>
              <h2>اطلب إيجار</h2>
              <label className="field">
                <span>تاريخ البداية</span>
                <input className="input" type="date" min={today()} value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              </label>
              <label className="field">
                <span>عدد الأيام</span>
                <input className="input" type="number" min="1" max="365" value={days} onChange={(e) => setDays(e.target.value)} required />
              </label>
              <label className="field">
                <span>ملاحظات (اختياري)</span>
                <textarea className="input" rows="2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="موقع العمل، متطلبات خاصة…" />
              </label>
              <div className="total"><span>الإجمالي</span><strong>{money(total)}</strong></div>
              {error && <p className="error">{error}</p>}
              <button className="btn btn-primary btn-block" disabled={busy}>
                {busy ? 'غير متاحة حالياً' : 'اطلب إيجار'}
              </button>
            </form>
          )}
        </aside>
      </div>
    </>
  )
}

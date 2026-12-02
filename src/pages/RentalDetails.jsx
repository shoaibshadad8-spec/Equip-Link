import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDB } from '../DBContext.jsx'
import { STEPS, STATUS, categoryOf, endDate, historyLabel, nextActions, waitingOn } from '../store.js'
import { CompanyDot, Empty, StatusBadge, fmtDate, fmtDateTime, money } from '../components/ui.jsx'

export default function RentalDetails() {
  const { id } = useParams()
  const { company, otherCompany, getRental, getEquipment, getCompany, act, selectCompany } = useDB()
  const [error, setError] = useState('')

  const rental = getRental(id)
  if (!rental) return <Empty icon="❓" title="الإيجار ده مش موجود"><Link className="link" to="/requests">الرجوع للطلبات</Link></Empty>

  const involved = rental.ownerId === company.id || rental.renterId === company.id
  if (!involved) {
    return (
      <Empty icon="🔒" title="الطلب ده مش بتاع شركتك">
        <button className="btn" onClick={() => selectCompany(otherCompany.id)}>بدّل إلى {otherCompany.name}</button>
      </Empty>
    )
  }

  const eq = getEquipment(rental.equipmentId)
  const owner = getCompany(rental.ownerId)
  const renter = getCompany(rental.renterId)
  const isOwner = rental.ownerId === company.id
  const actions = nextActions(rental, company.id)
  const waiting = waitingOn(rental)
  const rejected = rental.status === 'rejected'
  const stepIdx = STEPS.indexOf(rental.status)

  const run = (key) => {
    const res = act(rental.id, key)
    setError(res.ok ? '' : res.error)
  }

  return (
    <>
      <Link to="/requests" className="link back">→ الرجوع للطلبات</Link>
      <div className="page-head">
        <div>
          <h1>إيجار {rental.id}</h1>
          <p className="muted">{eq.name}</p>
        </div>
        <StatusBadge status={rental.status} />
      </div>

      {rejected ? (
        <div className="flash flash-bad">✕ تم رفض هذا الطلب{rental.history.at(-1).auto ? ' تلقائياً لأن المعدة أُجّرت لطلب آخر' : ''}.</div>
      ) : (
        <ol className="stepper">
          {STEPS.map((s, i) => (
            <li key={s} className={i < stepIdx ? 'done' : i === stepIdx ? 'now' : ''}>
              <span className="step-dot">{i < stepIdx || rental.status === 'completed' ? '✓' : i + 1}</span>
              <span className="step-label">{{ pending: 'طلب', accepted: 'قبول', delivered: 'تسليم', returned: 'إرجاع', completed: 'مكتمل' }[s]}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="detail">
        <section className="card detail-main">
          <h2>بيانات الإيجار</h2>
          <dl className="facts">
            <div><dt>المعدة</dt><dd>{categoryOf(eq.category).emoji} <Link className="link" to={`/equipment/${eq.id}`}>{eq.name}</Link></dd></div>
            <div><dt>المؤجّر</dt><dd><CompanyDot company={owner} size={22} /> {owner.name}</dd></div>
            <div><dt>المستأجر</dt><dd><CompanyDot company={renter} size={22} /> {renter.name}</dd></div>
            <div><dt>من</dt><dd>{fmtDate(rental.startDate)}</dd></div>
            <div><dt>إلى</dt><dd>{fmtDate(endDate(rental.startDate, rental.days))}</dd></div>
            <div><dt>المدة</dt><dd>{rental.days} يوم × {money(rental.pricePerDay)}</dd></div>
            <div><dt>الإجمالي</dt><dd><strong>{money(rental.total)}</strong></dd></div>
            {rental.note && <div><dt>ملاحظات</dt><dd>{rental.note}</dd></div>}
          </dl>

          <h2>سجل الحالة</h2>
          <ul className="timeline">
            {[...rental.history].reverse().map((h, i) => (
              <li key={i}>
                <span className="tl-dot" />
                <div>
                  <strong>{h.auto ? 'تم رفض الطلب تلقائياً (المعدة أُجّرت لطلب آخر)' : historyLabel(h.status)}</strong>
                  <small>{getCompany(h.by).name} · {fmtDateTime(h.at)}</small>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <aside className="card detail-side">
          <h2>الإجراء التالي</h2>
          {actions.length > 0 ? (
            <>
              <p className="muted">الدور عليك ({company.name}) — {isOwner ? 'كمؤجّر' : 'كمستأجر'}:</p>
              <div className="stack">
                {actions.map((a) => (
                  <button key={a.key} className={`btn btn-block ${a.tone === 'danger' ? 'btn-danger' : 'btn-primary'}`} onClick={() => run(a.key)}>
                    {a.label}
                  </button>
                ))}
              </div>
            </>
          ) : waiting ? (
            <>
              <p className="muted">
                بانتظار <b>{getCompany(waiting).name}</b> عشان يكمّل الخطوة دي: «{STATUS[rental.status].label}».
              </p>
              <button className="btn btn-block" onClick={() => selectCompany(waiting)}>
                ⇄ بدّل إلى {getCompany(waiting).name} لتنفيذ الخطوة
              </button>
            </>
          ) : (
            <p className="muted">{rejected ? 'الطلب مرفوض — مفيش إجراءات.' : '🎉 الإيجار اكتمل. المعدة رجعت متاحة للإيجار من جديد.'}</p>
          )}
          {error && <p className="error">{error}</p>}
        </aside>
      </div>
    </>
  )
}

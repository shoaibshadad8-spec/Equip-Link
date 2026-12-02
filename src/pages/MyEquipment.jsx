import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDB } from '../DBContext.jsx'
import { CATEGORIES } from '../store.js'
import EquipmentCard from '../components/EquipmentCard.jsx'
import { Empty } from '../components/ui.jsx'

export default function MyEquipment() {
  const { db, company, addEquipment } = useDB()
  const blank = { name: '', category: CATEGORIES[0].id, pricePerDay: '', city: company.city, description: '' }
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const [added, setAdded] = useState('')

  const mine = db.equipment.filter((e) => e.ownerId === company.id)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const res = addEquipment(form)
    if (!res.ok) return setError(res.error)
    setAdded(form.name)
    setForm({ ...blank, city: company.city })
    setError('')
    setOpen(false)
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>معداتي</h1>
          <p className="muted">المعدات اللي {company.name} بتعرضها للإيجار</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setOpen(!open); setAdded('') }}>
          {open ? 'إلغاء' : '+ إضافة معدة'}
        </button>
      </div>

      {added && <div className="flash">✓ تمت إضافة «{added}» — ظهرت دلوقتي في السوق للشركات التانية.</div>}

      {open && (
        <form className="card form-card" onSubmit={submit}>
          <h2>معدة جديدة</h2>
          <div className="form-grid">
            <label className="field">
              <span>اسم المعدة</span>
              <input className="input" value={form.name} onChange={set('name')} placeholder="مثال: لودر كوماتسو WA320" autoFocus />
            </label>
            <label className="field">
              <span>التصنيف</span>
              <select className="input" value={form.category} onChange={set('category')}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
              </select>
            </label>
            <label className="field">
              <span>السعر اليومي (ج.م)</span>
              <input className="input" type="number" min="1" value={form.pricePerDay} onChange={set('pricePerDay')} />
            </label>
            <label className="field">
              <span>المدينة</span>
              <input className="input" value={form.city} onChange={set('city')} />
            </label>
          </div>
          <label className="field">
            <span>الوصف</span>
            <textarea className="input" rows="3" value={form.description} onChange={set('description')} placeholder="الموديل، الحالة، المتضمّنات…" />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary">حفظ ونشر في السوق</button>
        </form>
      )}

      {mine.length === 0 ? (
        <Empty icon="🚧" title="لسه مفيش معدات">دوس «إضافة معدة» وابدأ تعرض معداتك.</Empty>
      ) : (
        <div className="grid">
          {mine.map((e) => <MineCard key={e.id} item={e} />)}
        </div>
      )}
    </>
  )
}

function MineCard({ item }) {
  const { db, getCompany } = useDB()
  const active = db.rentals.find(
    (r) => r.equipmentId === item.id && ['accepted', 'delivered', 'returned'].includes(r.status)
  )
  const pending = db.rentals.filter((r) => r.equipmentId === item.id && r.status === 'pending').length
  return (
    <EquipmentCard item={item}>
      {active ? (
        <Link className="link" to={`/rentals/${active.id}`}>عند {getCompany(active.renterId).name} ←</Link>
      ) : pending ? (
        <Link className="link" to="/requests">{pending} طلب جديد ←</Link>
      ) : null}
    </EquipmentCard>
  )
}

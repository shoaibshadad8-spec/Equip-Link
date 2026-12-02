import { useMemo, useState } from 'react'
import { useDB } from '../DBContext.jsx'
import { CATEGORIES } from '../store.js'
import EquipmentCard from '../components/EquipmentCard.jsx'
import { Empty } from '../components/ui.jsx'

export default function Market() {
  const { db, company } = useDB()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')

  // السوق = معدات الشركات التانية
  const items = useMemo(() => {
    const term = q.trim().toLowerCase()
    return db.equipment.filter(
      (e) =>
        e.ownerId !== company.id &&
        (cat === 'all' || e.category === cat) &&
        (!term || `${e.name} ${e.city} ${e.description}`.toLowerCase().includes(term))
    )
  }, [db.equipment, company.id, q, cat])

  return (
    <>
      <div className="page-head">
        <div>
          <h1>السوق</h1>
          <p className="muted">معدات متاحة للإيجار من الشركات الأخرى</p>
        </div>
        <input
          className="input search"
          type="search"
          placeholder="ابحث باسم المعدة أو المدينة…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="chips">
        <button className={`chip ${cat === 'all' ? 'on' : ''}`} onClick={() => setCat('all')}>الكل</button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>
            {c.emoji} {c.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <Empty icon="🔍" title="مفيش معدات مطابقة">جرّب كلمة بحث تانية أو اختار «الكل».</Empty>
      ) : (
        <div className="grid">
          {items.map((e) => <EquipmentCard key={e.id} item={e} />)}
        </div>
      )}
    </>
  )
}

import { Link } from 'react-router-dom'
import { useDB } from '../DBContext.jsx'
import { categoryOf } from '../store.js'
import { CompanyDot, money } from './ui.jsx'

export default function EquipmentCard({ item, children }) {
  const { getCompany, isBusy } = useDB()
  const owner = getCompany(item.ownerId)
  const cat = categoryOf(item.category)
  const busy = isBusy(item.id)

  return (
    <article className="card eq-card">
      <Link to={`/equipment/${item.id}`} className="eq-thumb" aria-label={item.name}>
        <span>{cat.emoji}</span>
        <em className={`avail ${busy ? 'avail-no' : 'avail-yes'}`}>{busy ? 'مؤجّرة حالياً' : 'متاحة'}</em>
      </Link>
      <div className="eq-body">
        <span className="eq-cat">{cat.label}</span>
        <h3><Link to={`/equipment/${item.id}`}>{item.name}</Link></h3>
        <div className="eq-meta">
          <span className="eq-owner"><CompanyDot company={owner} size={20} /> {owner.name}</span>
          <span>📍 {item.city}</span>
        </div>
        <div className="eq-foot">
          <strong className="price">{money(item.pricePerDay)}<small> / يوم</small></strong>
          {children}
        </div>
      </div>
    </article>
  )
}

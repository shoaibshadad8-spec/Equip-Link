import { NavLink, useNavigate } from 'react-router-dom'
import { useDB } from '../DBContext.jsx'
import { CompanyDot } from './ui.jsx'

export default function Header() {
  const { db, company, otherCompany, selectCompany, leaveCompany, reset } = useDB()
  const navigate = useNavigate()

  // عدد الطلبات الواردة اللي مستنية رد
  const pending = db.rentals.filter((r) => r.ownerId === company.id && r.status === 'pending').length
  // طلبات محتاجة إجراء مني (تسليم/إرجاع/استلام)
  const todo = db.rentals.filter(
    (r) =>
      (r.ownerId === company.id && (r.status === 'accepted' || r.status === 'returned')) ||
      (r.renterId === company.id && r.status === 'delivered')
  ).length
  const badge = pending + todo

  const switchTo = () => {
    selectCompany(otherCompany.id)
    navigate('/market')
  }
  const onReset = () => {
    if (window.confirm('هترجع كل البيانات للوضع الابتدائي (المعدات التجريبية، من غير أي طلبات). متأكد؟')) {
      reset()
      navigate('/market')
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-in">
        <NavLink to="/market" className="brand">
          <span className="brand-mark">⚙</span> إكويب<b>لينك</b>
        </NavLink>

        <nav className="nav">
          <NavLink to="/market">السوق</NavLink>
          <NavLink to="/my-equipment">معداتي</NavLink>
          <NavLink to="/requests">
            الطلبات {badge > 0 && <span className="count">{badge}</span>}
          </NavLink>
        </nav>

        <div className="who">
          <span className="who-chip">
            <CompanyDot company={company} size={26} />
            <span>{company.name}</span>
          </span>
          <button className="btn btn-ghost btn-sm" onClick={switchTo} title="تبديل الشركة">
            ⇄ بدّل إلى {otherCompany.name}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => { leaveCompany(); navigate('/') }}>
            خروج
          </button>
          <button className="btn btn-ghost btn-sm" onClick={onReset} title="إعادة ضبط البيانات التجريبية">
            ↺
          </button>
        </div>
      </div>
    </header>
  )
}

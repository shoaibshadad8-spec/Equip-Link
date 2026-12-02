import { useNavigate } from 'react-router-dom'
import { useDB } from '../DBContext.jsx'

export default function SelectCompany() {
  const { companies, selectCompany, company } = useDB()
  const navigate = useNavigate()

  const enter = (id) => {
    selectCompany(id)
    navigate('/market')
  }

  return (
    <div className="select">
      <div className="select-in">
        <div className="brand brand-lg"><span className="brand-mark">⚙</span> إكويب<b>لينك</b></div>
        <h1>سوق تأجير المعدات بين الشركات</h1>
        <p className="lead">
          الشركة الواحدة ممكن تكون <b>مؤجّر</b> و<b>مستأجر</b> في نفس الوقت.
          اختار شركة وادخل — وتقدر تبدّل بينهم في أي لحظة.
        </p>

        <div className="company-grid">
          {companies.map((c) => (
            <button key={c.id} className="company-card" style={{ '--c': c.color }} onClick={() => enter(c.id)}>
              <span className="company-emoji">{c.emoji}</span>
              <strong>{c.name}</strong>
              <span>{c.tagline}</span>
              <span className="company-city">📍 {c.city}</span>
              <span className="company-go">{company?.id === c.id ? 'متابعة بهذه الشركة ←' : 'الدخول ←'}</span>
            </button>
          ))}
        </div>

        <p className="note">
          النسخة التدريبية دي بتخزّن البيانات في متصفحك (localStorage) — مفيش تسجيل دخول ولا قاعدة بيانات.
        </p>
      </div>
    </div>
  )
}

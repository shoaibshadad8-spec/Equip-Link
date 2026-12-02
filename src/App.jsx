import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useDB } from './DBContext.jsx'
import Header from './components/Header.jsx'
import SelectCompany from './pages/SelectCompany.jsx'
import Market from './pages/Market.jsx'
import EquipmentDetails from './pages/EquipmentDetails.jsx'
import MyEquipment from './pages/MyEquipment.jsx'
import Requests from './pages/Requests.jsx'
import RentalDetails from './pages/RentalDetails.jsx'

// أي صفحة غير اختيار الشركة تتطلب إن شركة تكون مختارة
function Guard({ children }) {
  const { company } = useDB()
  return company ? children : <Navigate to="/" replace />
}

export default function App() {
  const { pathname } = useLocation()
  const { company } = useDB()
  const showHeader = company && pathname !== '/'

  return (
    <>
      {showHeader && <Header />}
      <main className={showHeader ? 'page' : ''}>
        <Routes>
          <Route path="/" element={<SelectCompany />} />
          <Route path="/market" element={<Guard><Market /></Guard>} />
          <Route path="/equipment/:id" element={<Guard><EquipmentDetails /></Guard>} />
          <Route path="/my-equipment" element={<Guard><MyEquipment /></Guard>} />
          <Route path="/requests" element={<Guard><Requests /></Guard>} />
          <Route path="/rentals/:id" element={<Guard><RentalDetails /></Guard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}

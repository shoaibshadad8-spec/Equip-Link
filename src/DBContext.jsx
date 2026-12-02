import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  COMPANIES, DB_STORAGE_KEY, addEquipment as addEquipmentFn, applyAction, companyOf,
  createRental, isBusy as isBusyFn, loadCompanyId, loadDB, resetDB, saveCompanyId,
} from './store.js'

const DBContext = createContext(null)

export function DBProvider({ children }) {
  const [db, setDb] = useState(loadDB)
  const [companyId, setCompanyId] = useState(loadCompanyId)

  // لو تبويب تاني غيّر البيانات، نحدّث هنا (بيخلّيك تفتح تبويبين: شركة النيل والدلتا جنب بعض)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === DB_STORAGE_KEY || e.key === null) setDb(loadDB())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // أي تعديل: نقرا آخر نسخة من localStorage، نطبّق التغيير، نحفظ، ونحدّث الشاشة
  const commit = useCallback((fn) => {
    try {
      const result = fn(loadDB())
      const next = result.db || result
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(next))
      setDb(next)
      return { ok: true, id: result.id }
    } catch (e) {
      return { ok: false, error: e.message }
    }
  }, [])

  const selectCompany = useCallback((id) => {
    saveCompanyId(id)
    setCompanyId(id)
  }, [])
  const leaveCompany = useCallback(() => selectCompany(null), [selectCompany])

  const value = useMemo(() => {
    const company = companyOf(companyId) || null
    return {
      db,
      companies: COMPANIES,
      company,
      otherCompany: company ? COMPANIES.find((c) => c.id !== company.id) : null,
      selectCompany,
      leaveCompany,
      getCompany: companyOf,
      getEquipment: (id) => db.equipment.find((e) => e.id === id),
      getRental: (id) => db.rentals.find((r) => r.id === id),
      isBusy: (id) => isBusyFn(db, id),
      addEquipment: (data) => commit((d) => addEquipmentFn(d, companyId, data)),
      requestRental: (data) => commit((d) => createRental(d, { ...data, renterId: companyId })),
      act: (rentalId, action) => commit((d) => applyAction(d, rentalId, action, companyId)),
      reset: () => { const fresh = resetDB(); setDb(fresh); return { ok: true } },
    }
  }, [db, companyId, commit, selectCompany, leaveCompany])

  return <DBContext.Provider value={value}>{children}</DBContext.Provider>
}

export function useDB() {
  const ctx = useContext(DBContext)
  if (!ctx) throw new Error('useDB لازم يتستخدم جوه DBProvider')
  return ctx
}

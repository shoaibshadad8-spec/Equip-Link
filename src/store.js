// طبقة البيانات: كل الدوال "نقية" — بتاخد db وترجّع db جديدة.
// التخزين في localStorage بدل قاعدة بيانات (الربط بـ PostgreSQL/Supabase = النسخة الجاية).

const DB_KEY = 'equiplink_db_v1'
const COMPANY_KEY = 'equiplink_company' // بنخزنها في sessionStorage عشان كل تبويب يبقى شركة مختلفة

export const COMPANIES = [
  { id: 'nile', name: 'شركة النيل', tagline: 'مقاولات وإنشاءات', city: 'القاهرة', emoji: '🌊', color: '#0e7490' },
  { id: 'delta', name: 'شركة الدلتا', tagline: 'معدات زراعية وصناعية', city: 'المنصورة', emoji: '🌾', color: '#a16207' },
]

export const CATEGORIES = [
  { id: 'excavators', label: 'حفارات', emoji: '🚜' },
  { id: 'lifting', label: 'رافعات', emoji: '🏗️' },
  { id: 'generators', label: 'مولدات', emoji: '⚡' },
  { id: 'mixers', label: 'خلاطات', emoji: '🧱' },
  { id: 'scaffolding', label: 'سقالات', emoji: '🪜' },
  { id: 'pumps', label: 'ضواغط ومضخات', emoji: '💧' },
  { id: 'agri', label: 'معدات زراعية', emoji: '🌾' },
]

export const categoryOf = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0]
export const companyOf = (id) => COMPANIES.find((c) => c.id === id)

// حالات الإيجار
export const STATUS = {
  pending: { label: 'بانتظار الرد', tone: 'warn' },
  accepted: { label: 'مقبول — بانتظار التسليم', tone: 'info' },
  rejected: { label: 'مرفوض', tone: 'bad' },
  delivered: { label: 'تم التسليم — قيد الإيجار', tone: 'info' },
  returned: { label: 'تم الإرجاع — بانتظار التأكيد', tone: 'info' },
  completed: { label: 'مكتمل', tone: 'ok' },
}
export const STEPS = ['pending', 'accepted', 'delivered', 'returned', 'completed']
const ACTIVE = ['accepted', 'delivered', 'returned'] // المعدة مش متاحة وهي في الحالات دي

const HISTORY_LABEL = {
  pending: 'تم إرسال طلب الإيجار',
  accepted: 'تم قبول الطلب',
  rejected: 'تم رفض الطلب',
  delivered: 'تم تسليم المعدة للمستأجر',
  returned: 'تم إرجاع المعدة للمؤجّر',
  completed: 'تم تأكيد الاستلام — الإيجار مكتمل',
}
export const historyLabel = (s) => HISTORY_LABEL[s]

const now = () => new Date().toISOString()

function seed() {
  const eq = (n, ownerId, name, category, pricePerDay, city, description) => ({
    id: 'e' + n, ownerId, name, category, pricePerDay, city, description, createdAt: now(),
  })
  return {
    v: 1,
    seq: 0,
    equipment: [
      eq(1, 'nile', 'حفار كاتربيلر 320', 'excavators', 4500, 'القاهرة', 'حفار هيدروليكي 20 طن، موديل 2021، شامل المشغّل عند الطلب.'),
      eq(2, 'nile', 'خلاط خرسانة 350 لتر', 'mixers', 600, 'الجيزة', 'خلاط متحرك بمحرك ديزل، مناسب للمواقع الصغيرة والمتوسطة.'),
      eq(3, 'nile', 'مولد كهرباء 100 ك.ف.أ', 'generators', 1800, 'القاهرة', 'مولد صامت بخزان وقود يكفي 12 ساعة تشغيل متواصل.'),
      eq(4, 'nile', 'سقالات معدنية (500 قطعة)', 'scaffolding', 900, 'القاهرة', 'سقالات معدنية مجلفنة بالكامل مع الوصلات والألواح.'),
      eq(5, 'delta', 'جرار زراعي نيو هولاند 90 حصان', 'agri', 1500, 'المنصورة', 'جرار بحالة ممتازة مع محراث ثلاثي الأسلحة.'),
      eq(6, 'delta', 'رافعة شوكية 3 طن', 'lifting', 1200, 'دمياط', 'رافعة شوكية ديزل مناسبة للمخازن والمصانع.'),
      eq(7, 'delta', 'ضاغط هواء 7 بار', 'pumps', 450, 'المنصورة', 'ضاغط متنقل مع خراطيم ومطارق هوائية.'),
      eq(8, 'delta', 'مضخة مياه ديزل 6 بوصة', 'pumps', 700, 'طنطا', 'مضخة لشفط المياه الجوفية وأعمال الري الكبيرة.'),
    ],
    rentals: [],
  }
}

export function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.v === 1) return parsed
    }
  } catch { /* ignore */ }
  const fresh = seed()
  saveDB(fresh)
  return fresh
}

export function saveDB(db) {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)) } catch { /* ignore */ }
}

export function resetDB() {
  const fresh = seed()
  saveDB(fresh)
  return fresh
}

export const DB_STORAGE_KEY = DB_KEY

export function loadCompanyId() {
  try {
    const id = sessionStorage.getItem(COMPANY_KEY)
    return companyOf(id) ? id : null
  } catch { return null }
}
export function saveCompanyId(id) {
  try {
    if (id) sessionStorage.setItem(COMPANY_KEY, id)
    else sessionStorage.removeItem(COMPANY_KEY)
  } catch { /* ignore */ }
}

// ---------- منطق الأعمال ----------

export const isBusy = (db, equipmentId) =>
  db.rentals.some((r) => r.equipmentId === equipmentId && ACTIVE.includes(r.status))

export const activeRentalOf = (db, equipmentId) =>
  db.rentals.find((r) => r.equipmentId === equipmentId && ACTIVE.includes(r.status))

export function addEquipment(db, ownerId, data) {
  const name = (data.name || '').trim()
  const price = Number(data.pricePerDay)
  if (!name) throw new Error('اكتب اسم المعدة')
  if (!(price > 0)) throw new Error('السعر اليومي لازم يكون أكبر من صفر')
  const item = {
    id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    ownerId,
    name,
    category: data.category,
    pricePerDay: Math.round(price),
    city: (data.city || '').trim() || companyOf(ownerId).city,
    description: (data.description || '').trim(),
    createdAt: now(),
  }
  return { db: { ...db, equipment: [item, ...db.equipment] }, id: item.id }
}

export function createRental(db, { equipmentId, renterId, days, startDate, note }) {
  const eq = db.equipment.find((e) => e.id === equipmentId)
  if (!eq) throw new Error('المعدة غير موجودة')
  if (eq.ownerId === renterId) throw new Error('مينفعش تستأجر معدة تخص شركتك')
  const d = Math.floor(Number(days))
  if (!(d >= 1 && d <= 365)) throw new Error('عدد الأيام لازم يكون بين 1 و365')
  if (!startDate || Number.isNaN(Date.parse(startDate))) throw new Error('اختار تاريخ بداية صحيح')
  if (isBusy(db, equipmentId)) throw new Error('المعدة دي مؤجّرة حالياً')
  if (db.rentals.some((r) => r.equipmentId === equipmentId && r.renterId === renterId && r.status === 'pending'))
    throw new Error('عندك طلب بانتظار الرد على المعدة دي بالفعل')

  const seq = db.seq + 1
  const rental = {
    id: 'R-' + (1000 + seq),
    equipmentId,
    ownerId: eq.ownerId,
    renterId,
    days: d,
    startDate,
    pricePerDay: eq.pricePerDay, // نثبّت السعر وقت الطلب
    total: d * eq.pricePerDay,
    note: (note || '').trim(),
    status: 'pending',
    history: [{ status: 'pending', at: now(), by: renterId }],
  }
  return { db: { ...db, seq, rentals: [rental, ...db.rentals] }, id: rental.id }
}

// الإجراءات المتاحة: مين يقدر ينفّذها ومن أي حالة
const ACTIONS = {
  accept: { from: 'pending', by: 'owner', to: 'accepted', label: 'قبول الطلب', tone: 'primary' },
  reject: { from: 'pending', by: 'owner', to: 'rejected', label: 'رفض', tone: 'danger' },
  deliver: { from: 'accepted', by: 'owner', to: 'delivered', label: 'تأكيد تسليم المعدة', tone: 'primary' },
  return: { from: 'delivered', by: 'renter', to: 'returned', label: 'تأكيد إرجاع المعدة', tone: 'primary' },
  complete: { from: 'returned', by: 'owner', to: 'completed', label: 'تأكيد الاستلام وإغلاق الإيجار', tone: 'primary' },
}

export function nextActions(rental, companyId) {
  const role = rental.ownerId === companyId ? 'owner' : rental.renterId === companyId ? 'renter' : null
  if (!role) return []
  return Object.entries(ACTIONS)
    .filter(([, a]) => a.from === rental.status && a.by === role)
    .map(([key, a]) => ({ key, label: a.label, tone: a.tone }))
}

// مين الطرف اللي الدور عليه دلوقتي؟
export function waitingOn(rental) {
  const a = Object.values(ACTIONS).find((x) => x.from === rental.status)
  if (!a) return null
  return a.by === 'owner' ? rental.ownerId : rental.renterId
}

export function applyAction(db, rentalId, actionKey, actorId) {
  const rental = db.rentals.find((r) => r.id === rentalId)
  const action = ACTIONS[actionKey]
  if (!rental || !action) throw new Error('إجراء غير معروف')
  const actorRole = rental.ownerId === actorId ? 'owner' : rental.renterId === actorId ? 'renter' : null
  if (actorRole !== action.by) throw new Error('الإجراء ده مش من صلاحيات شركتك')
  if (rental.status !== action.from) throw new Error('حالة الطلب اتغيّرت — حدّث الصفحة')

  const at = now()
  let rentals = db.rentals.map((r) =>
    r.id === rentalId
      ? { ...r, status: action.to, history: [...r.history, { status: action.to, at, by: actorId }] }
      : r
  )
  // لما نقبل طلب، أي طلبات تانية معلّقة على نفس المعدة بتتقفل تلقائياً
  if (actionKey === 'accept') {
    rentals = rentals.map((r) =>
      r.id !== rentalId && r.equipmentId === rental.equipmentId && r.status === 'pending'
        ? { ...r, status: 'rejected', history: [...r.history, { status: 'rejected', at, by: actorId, auto: true }] }
        : r
    )
  }
  return { ...db, rentals }
}

export const endDate = (startDate, days) => {
  const d = new Date(startDate)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

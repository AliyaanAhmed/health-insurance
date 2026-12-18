const arabic: Readonly<Record<string, string>> = {
  Dashboard: 'لوحة التحكم',
  Quotes: 'عروض الأسعار',
  Clients: 'العملاء',
  'Plans library': 'مكتبة الخطط',
  Documents: 'المستندات',
  Settings: 'الإعدادات',
  'Style guide': 'دليل التصميم',
  'Sitemap & flow': 'خريطة الشاشات',
  Prototype: 'النموذج الأولي',
  Collapse: 'طي',
  'Search quotes, clients, QRN…': 'ابحث عن عرض أو عميل…',
  'Ask AI': 'اسأل الذكاء الاصطناعي',
  'Create quote': 'إنشاء عرض',
  'How it works': 'كيف يعمل',
  'State preview': 'حالة العرض',
  'View as role': 'العرض حسب الدور',
  Back: 'رجوع',
  Continue: 'متابعة',
  'Save as draft': 'حفظ كمسودة',
  'Submit quote': 'إرسال العرض',
  'Company info': 'بيانات الشركة',
  Census: 'بيانات الأعضاء',
  'Plan selection': 'اختيار الخطة',
  'Benefits & pricing': 'المزايا والتسعير',
  'Review & submit': 'المراجعة والإرسال',
  'Your quote so far': 'عرضك حتى الآن',
  'Sign in': 'تسجيل الدخول',
  Email: 'البريد الإلكتروني',
  Password: 'كلمة المرور',
  'Select members': 'اختيار الأعضاء',
  'Form & delivery': 'النموذج والإرسال',
  'Review & send': 'المراجعة والإرسال',
  'Your MAF so far': 'نموذجك حتى الآن',
  'Log out': 'تسجيل الخروج',
  Profile: 'الملف الشخصي',
  Agency: 'الوكالة',
  Notifications: 'الإشعارات',
}
const arabicByLabel = new Map(Object.entries(arabic).map(([label, value]) => [label.toLowerCase(), value]))
export const translator = (language: string) => (label: string) =>
  language === 'ar' ? (arabic[label] ?? arabicByLabel.get(label.toLowerCase()) ?? label) : label
export const formatAed = (e: number | string | null | undefined, t: { dp?: number } = {}) =>
  e == null || Number.isNaN(e)
    ? '—'
    : `AED ${Number(e).toLocaleString('en-US', { minimumFractionDigits: t.dp ?? 2, maximumFractionDigits: t.dp ?? 2 })}`
export const formatNumber = (e: number | string, t = 0) =>
  Number(e).toLocaleString('en-US', { minimumFractionDigits: t, maximumFractionDigits: t })
export const formatPercent = (e: number, t = 0) => `${(e * 100).toFixed(t)}%`
export const padTwo = (e: string | number) => String(e).padStart(2, '0')
export const toIsoDate = (e?: Date | null) =>
  e ? `${e.getFullYear()}-${padTwo(e.getMonth() + 1)}-${padTwo(e.getDate())}` : ''
export const fromIsoDate = (e?: string | null) => {
  if (!e) return null
  const [t, r, a] = e.split('-').map(Number)
  return new Date(t, r - 1, a)
}
export const formatDate = (e?: Date | null) =>
  e ? `${padTwo(e.getDate())}/${padTwo(e.getMonth() + 1)}/${e.getFullYear()}` : '—'
export const formatDateTime = (e?: Date | null) =>
  e ? `${formatDate(e)} ${padTwo(e.getHours())}:${padTwo(e.getMinutes())}` : '—'
export const addDays = (e: Date | number | string, t: number) => {
  const r = new Date(e instanceof Date ? e.getTime() : e)
  r.setDate(r.getDate() + t)
  return r
}
export const addYears = (e: Date | number | string, t: number) => {
  const r = new Date(e instanceof Date ? e.getTime() : e)
  r.setFullYear(r.getFullYear() + t)
  return r
}
export const today = () => {
  const e = new Date()
  return new Date(e.getFullYear(), e.getMonth(), e.getDate())
}
export const daysBetween = (e: Date | null | undefined, t: Date | null | undefined) =>
  Math.round((Number(t) - Number(e)) / 864e5)
export function parseDateOfBirth(e?: string | null) {
  const t = /^(\d{2})-(\d{2})-(\d{4})$/.exec(e || '')
  if (!t) return null
  const r = new Date(+t[3], +t[2] - 1, +t[1])
  return r.getMonth() === +t[2] - 1 ? r : null
}
export function ageOn(e?: Date | null, t?: Date | null) {
  if (!e || !t) return 0
  let r = t.getFullYear() - e.getFullYear()
  if (t.getMonth() < e.getMonth() || (t.getMonth() === e.getMonth() && t.getDate() < e.getDate())) {
    r -= 1
  }
  return r
}
export function relativeTime(e: Date) {
  const t = Math.max(0, Math.round((Date.now() - e.getTime()) / 6e4))
  if (t < 1) return 'just now'
  if (t < 60) return `${t} min ago`
  const r = Math.round(t / 60)
  return r < 24 ? `${r} h ago` : `${Math.round(r / 24)} d ago`
}

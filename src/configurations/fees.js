// Shared by the Students & Fees pages, the receipt, the statement and the dashboard.

// Printed at the top of every receipt and statement.
export const CENTER = {
  name: 'FDSC – Firdaws Distance Study Center',
  addressLines: ['Kasipeta, Opposite RVM High School', 'Venkatagiri, Tirupati District, Andhra Pradesh'],
  phone: '+91 70328 36912',
  email: 'Mailme.fdsc@gmail.com',
}

export const PAYMENT_MODES = ['Cash', 'UPI', 'Bank transfer', 'Cheque', 'Card']
export const STUDENT_STATUSES = ['Active', 'Completed', 'Discontinued']

export const STUDENT_STATUS_COLORS = {
  Active: { bg: '#e3f3e8', fg: '#1d6b3c' },
  Completed: { bg: '#e8eefb', fg: '#1f4fbf' },
  Discontinued: { bg: '#efefef', fg: '#5c5c5c' },
}

// ₹30,000 or ₹7,500.50 (Indian digit grouping; paise shown only when there are any).
export const money = (value) => {
  const n = Number(value || 0)
  return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`
}

// 'YYYY-MM-DD' → '15 Nov 2026' (plain dates, so no time-zone shifting).
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const formatDay = (iso) => {
  if (!iso) return ''
  const [y, m, d] = String(iso).slice(0, 10).split('-')
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`
}

// Today's date on this computer, as YYYY-MM-DD (for the date fields).
export const todayISO = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

// Keeps only digits and one decimal point with up to 2 decimals, for the rupee fields.
export const cleanAmountInput = (text) => {
  const cleaned = String(text).replace(/[^\d.]/g, '')
  const [whole, ...rest] = cleaned.split('.')
  return rest.length ? `${whole}.${rest.join('').slice(0, 2)}` : whole
}

/* ---------------- amount in words (Indian system: lakh, crore) ---------------- */

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

const below100 = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`)
const below1000 = (n) => (n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? ` ${below100(n % 100)}` : ''}` : below100(n))

const wholeInWords = (n) => {
  if (n === 0) return 'Zero'
  const parts = []
  const crore = Math.floor(n / 10000000)
  const lakh = Math.floor((n % 10000000) / 100000)
  const thousand = Math.floor((n % 100000) / 1000)
  const rest = n % 1000
  if (crore) parts.push(`${below1000(crore)} Crore`)
  if (lakh) parts.push(`${below100(lakh)} Lakh`)
  if (thousand) parts.push(`${below100(thousand)} Thousand`)
  if (rest) parts.push(below1000(rest))
  return parts.join(' ')
}

// 7500.5 → "Rupees Seven Thousand Five Hundred and Fifty Paise Only"
export const amountInWords = (value) => {
  const paiseTotal = Math.round(Number(value || 0) * 100)
  const rupees = Math.floor(paiseTotal / 100)
  const paise = paiseTotal % 100
  return `Rupees ${wholeInWords(rupees)}${paise ? ` and ${below100(paise)} Paise` : ''} Only`
}

export interface FormatINROptions {
  showDecimals?: boolean
}

const inrWithDecimalsFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const inrDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

/**
 * Rounds a numeric amount to 2 decimal places (paise precision) to prevent
 * binary floating-point drift across additions and edits.
 */
export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100
  return Object.is(rounded, -0) ? 0 : rounded
}

/**
 * Formats a numeric value in Indian Rupees (INR) using the Indian numbering
 * system (e.g., ₹1,00,000.00).
 */
export function formatINR(
  amount: number,
  options: FormatINROptions = {},
): string {
  const { showDecimals = false } = options
  const normalized = roundCurrency(amount)
  return showDecimals
    ? inrWithDecimalsFormatter.format(normalized)
    : inrWholeFormatter.format(Math.round(normalized))
}

/**
 * Formats an INR value compactly using Indian units (k, L, Cr) for chart axes.
 */
export function formatCompactINR(amount: number): string {
  const normalized = roundCurrency(amount)
  const sign = normalized < 0 ? '-' : ''
  const abs = Math.abs(normalized)

  if (abs >= 10_000_000) {
    const val = (abs / 10_000_000).toFixed(1).replace(/\.0$/, '')
    return `${sign}₹${val}Cr`
  }
  if (abs >= 100_000) {
    const val = (abs / 100_000).toFixed(1).replace(/\.0$/, '')
    return `${sign}₹${val}L`
  }
  if (abs >= 1_000) {
    const val = (abs / 1_000).toFixed(1).replace(/\.0$/, '')
    return `${sign}₹${val}k`
  }
  return `${sign}₹${Math.round(abs)}`
}

/**
 * Formats an ISO calendar date string (YYYY-MM-DD) for display in en-IN locale.
 */
export function formatDisplayDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim())
  if (!match) {
    return isoDate
  }
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return isoDate
  }
  return inrDateFormatter.format(date)
}

/**
 * Returns today's local date as YYYY-MM-DD.
 */
export function getTodayISODate(now: Date = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

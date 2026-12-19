import type { Category, Transaction, TransactionType } from '../types/finance'
import { roundCurrency } from './formatters'

export interface MonthlySummary {
  yearMonth: string
  totalIncome: number
  totalExpenses: number
  monthlyBalance: number
  transactionCount: number
}

export interface CategoryBreakdownItem {
  categoryId: string
  name: string
  color: string
  amount: number
  percentage: number
  count: number
}

export interface MonthlyTrendPoint {
  yearMonth: string
  label: string
  income: number
  expense: number
  balance: number
}

const shortMonthFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  year: 'numeric',
})

const longMonthFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'long',
  year: 'numeric',
})

export function getCurrentYearMonth(now: Date = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export function formatYearMonthLabel(
  yearMonth: string,
  style: 'short' | 'long' = 'short',
): string {
  const match = /^(\d{4})-(\d{2})$/.exec(yearMonth)
  if (!match) {
    return yearMonth
  }
  const year = Number(match[1])
  const month = Number(match[2])
  if (month < 1 || month > 12) {
    return yearMonth
  }
  const date = new Date(year, month - 1, 1)
  return style === 'long'
    ? longMonthFormatter.format(date)
    : shortMonthFormatter.format(date)
}

export function getAvailableMonths(
  transactions: readonly Transaction[],
  currentYearMonth: string = getCurrentYearMonth(),
): string[] {
  const months = new Set<string>([currentYearMonth])
  for (const txn of transactions) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(txn.date)) {
      months.add(txn.date.slice(0, 7))
    }
  }
  return Array.from(months).sort((a, b) => b.localeCompare(a))
}

export function calculateMonthlySummary(
  transactions: readonly Transaction[],
  yearMonth: string,
): MonthlySummary {
  let income = 0
  let expenses = 0
  let count = 0

  for (const txn of transactions) {
    if (!txn.date.startsWith(`${yearMonth}-`)) {
      continue
    }
    count += 1
    if (txn.type === 'income') {
      income += txn.amount
    } else {
      expenses += txn.amount
    }
  }

  const totalIncome = roundCurrency(income)
  const totalExpenses = roundCurrency(expenses)

  return {
    yearMonth,
    totalIncome,
    totalExpenses,
    monthlyBalance: roundCurrency(totalIncome - totalExpenses),
    transactionCount: count,
  }
}

export function calculateCategoryBreakdown(
  transactions: readonly Transaction[],
  categories: readonly Category[],
  options: { yearMonth?: string; type?: TransactionType } = {},
): CategoryBreakdownItem[] {
  const { yearMonth, type = 'expense' } = options
  const categoryById = new Map(categories.map((cat) => [cat.id, cat]))
  const totalsByCategory = new Map<string, { amount: number; count: number }>()

  let grandTotal = 0

  for (const txn of transactions) {
    if (txn.type !== type) {
      continue
    }
    if (yearMonth && !txn.date.startsWith(`${yearMonth}-`)) {
      continue
    }

    const current = totalsByCategory.get(txn.categoryId) ?? {
      amount: 0,
      count: 0,
    }
    totalsByCategory.set(txn.categoryId, {
      amount: roundCurrency(current.amount + txn.amount),
      count: current.count + 1,
    })
    grandTotal = roundCurrency(grandTotal + txn.amount)
  }

  if (grandTotal <= 0) {
    return []
  }

  const items: CategoryBreakdownItem[] = []
  for (const [categoryId, entry] of totalsByCategory.entries()) {
    const category = categoryById.get(categoryId)
    items.push({
      categoryId,
      name: category?.name ?? 'Uncategorized',
      color: category?.color ?? '#64748b',
      amount: entry.amount,
      percentage: Math.round((entry.amount / grandTotal) * 1000) / 10,
      count: entry.count,
    })
  }

  return items.sort((a, b) => b.amount - a.amount)
}

function getConsecutiveMonths(
  endYearMonth: string,
  monthCount: number,
): string[] {
  const match = /^(\d{4})-(\d{2})$/.exec(endYearMonth)
  if (!match || monthCount <= 0) {
    return []
  }
  const endYear = Number(match[1])
  const endMonthIndex = Number(match[2]) - 1

  const result: string[] = []
  for (let offset = monthCount - 1; offset >= 0; offset -= 1) {
    const date = new Date(endYear, endMonthIndex - offset, 1)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    result.push(`${year}-${month}`)
  }
  return result
}

export function buildMonthlyTrendSeries(
  transactions: readonly Transaction[],
  endYearMonth: string,
  monthCount = 6,
): MonthlyTrendPoint[] {
  const months = getConsecutiveMonths(endYearMonth, monthCount)
  const buckets = new Map<string, { income: number; expense: number }>()

  for (const ym of months) {
    buckets.set(ym, { income: 0, expense: 0 })
  }

  for (const txn of transactions) {
    const ym = txn.date.slice(0, 7)
    const bucket = buckets.get(ym)
    if (!bucket) {
      continue
    }
    if (txn.type === 'income') {
      bucket.income = roundCurrency(bucket.income + txn.amount)
    } else {
      bucket.expense = roundCurrency(bucket.expense + txn.amount)
    }
  }

  return months.map((ym) => {
    const bucket = buckets.get(ym) ?? { income: 0, expense: 0 }
    return {
      yearMonth: ym,
      label: formatYearMonthLabel(ym, 'short'),
      income: bucket.income,
      expense: bucket.expense,
      balance: roundCurrency(bucket.income - bucket.expense),
    }
  })
}

import type { Category, FilterState, Transaction } from '../types/finance'
import { roundCurrency } from './formatters'

export const INITIAL_FILTER_STATE: FilterState = {
  search: '',
  type: 'all',
  categoryId: 'all',
  tag: 'all',
  dateFrom: '',
  dateTo: '',
}

export interface TransactionTotals {
  totalIncome: number
  totalExpenses: number
  balance: number
}

export function hasActiveFilters(filters: FilterState): boolean {
  return (
    filters.search.trim().length > 0 ||
    filters.type !== 'all' ||
    filters.categoryId !== 'all' ||
    filters.tag !== 'all' ||
    filters.dateFrom.length > 0 ||
    filters.dateTo.length > 0
  )
}

export function extractUniqueTags(
  transactions: readonly Transaction[],
): string[] {
  const seen = new Map<string, string>()
  for (const txn of transactions) {
    for (const tag of txn.tags) {
      const key = tag.toLowerCase()
      if (!seen.has(key)) {
        seen.set(key, tag)
      }
    }
  }
  return Array.from(seen.values()).sort((a, b) =>
    a.localeCompare(b, 'en-IN', { sensitivity: 'base' }),
  )
}

export function sortTransactionsNewestFirst(
  transactions: readonly Transaction[],
): Transaction[] {
  return [...transactions].sort((a, b) => {
    const dateCmp = b.date.localeCompare(a.date)
    if (dateCmp !== 0) {
      return dateCmp
    }
    return b.createdAt.localeCompare(a.createdAt)
  })
}

export function filterTransactions(
  transactions: readonly Transaction[],
  categories: readonly Category[],
  filters: FilterState,
): Transaction[] {
  const categoryNameById = new Map(
    categories.map((cat) => [cat.id, cat.name.toLowerCase()]),
  )
  const searchQuery = filters.search.trim().toLowerCase()
  const targetTag = filters.tag.toLowerCase()

  const filtered = transactions.filter((txn) => {
    if (filters.type !== 'all' && txn.type !== filters.type) {
      return false
    }
    if (filters.categoryId !== 'all' && txn.categoryId !== filters.categoryId) {
      return false
    }
    if (filters.tag !== 'all') {
      const hasTag = txn.tags.some((t) => t.toLowerCase() === targetTag)
      if (!hasTag) {
        return false
      }
    }
    if (filters.dateFrom && txn.date < filters.dateFrom) {
      return false
    }
    if (filters.dateTo && txn.date > filters.dateTo) {
      return false
    }
    if (searchQuery.length > 0) {
      const noteMatch = txn.note.toLowerCase().includes(searchQuery)
      const categoryName = categoryNameById.get(txn.categoryId) ?? ''
      const categoryMatch = categoryName.includes(searchQuery)
      const tagMatch = txn.tags.some((t) =>
        t.toLowerCase().includes(searchQuery),
      )
      const amountMatch = String(txn.amount).includes(searchQuery)
      if (!noteMatch && !categoryMatch && !tagMatch && !amountMatch) {
        return false
      }
    }
    return true
  })

  return sortTransactionsNewestFirst(filtered)
}

export function calculateTotals(
  transactions: readonly Transaction[],
): TransactionTotals {
  let income = 0
  let expenses = 0

  for (const txn of transactions) {
    if (txn.type === 'income') {
      income += txn.amount
    } else {
      expenses += txn.amount
    }
  }

  const totalIncome = roundCurrency(income)
  const totalExpenses = roundCurrency(expenses)
  return {
    totalIncome,
    totalExpenses,
    balance: roundCurrency(totalIncome - totalExpenses),
  }
}

import { describe, expect, it } from 'vitest'
import { cloneDefaultCategories } from '../constants/defaultCategories'
import type { Transaction } from '../types/finance'
import {
  calculateTotals,
  extractUniqueTags,
  filterTransactions,
  hasActiveFilters,
  INITIAL_FILTER_STATE,
} from '../utils/transactions'

const sampleCategories = cloneDefaultCategories()

const sampleTransactions: Transaction[] = [
  {
    id: 't1',
    type: 'expense',
    amount: 450,
    categoryId: 'cat-food',
    date: '2026-12-05',
    note: 'Masala dosa & coffee',
    tags: ['breakfast', 'cafe'],
    createdAt: '2026-12-05T08:00:00.000Z',
    updatedAt: '2026-12-05T08:00:00.000Z',
  },
  {
    id: 't2',
    type: 'expense',
    amount: 1200,
    categoryId: 'cat-travel',
    date: '2026-12-08',
    note: 'Metro card recharge',
    tags: ['commute'],
    createdAt: '2026-12-08T09:00:00.000Z',
    updatedAt: '2026-12-08T09:00:00.000Z',
  },
  {
    id: 't3',
    type: 'income',
    amount: 85000,
    categoryId: 'cat-salary',
    date: '2026-12-01',
    note: 'December salary',
    tags: ['salary', 'monthly'],
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
]

describe('transaction utilities', () => {
  it('sorts newest first by default when no filters are active', () => {
    expect(hasActiveFilters(INITIAL_FILTER_STATE)).toBe(false)
    const result = filterTransactions(
      sampleTransactions,
      sampleCategories,
      INITIAL_FILTER_STATE,
    )
    expect(result.map((t) => t.id)).toEqual(['t2', 't1', 't3'])
  })

  it('filters by search query across note, category, tags, and amount', () => {
    const byNote = filterTransactions(sampleTransactions, sampleCategories, {
      ...INITIAL_FILTER_STATE,
      search: 'dosa',
    })
    expect(byNote.map((t) => t.id)).toEqual(['t1'])

    const byCategory = filterTransactions(
      sampleTransactions,
      sampleCategories,
      {
        ...INITIAL_FILTER_STATE,
        search: 'travel',
      },
    )
    expect(byCategory.map((t) => t.id)).toEqual(['t2'])

    const byAmount = filterTransactions(sampleTransactions, sampleCategories, {
      ...INITIAL_FILTER_STATE,
      search: '85000',
    })
    expect(byAmount.map((t) => t.id)).toEqual(['t3'])
  })

  it('filters by type, category, tag, and date range', () => {
    const byType = filterTransactions(sampleTransactions, sampleCategories, {
      ...INITIAL_FILTER_STATE,
      type: 'income',
    })
    expect(byType.map((t) => t.id)).toEqual(['t3'])

    const byTag = filterTransactions(sampleTransactions, sampleCategories, {
      ...INITIAL_FILTER_STATE,
      tag: 'commute',
    })
    expect(byTag.map((t) => t.id)).toEqual(['t2'])

    const byDateRange = filterTransactions(
      sampleTransactions,
      sampleCategories,
      {
        ...INITIAL_FILTER_STATE,
        dateFrom: '2026-12-05',
        dateTo: '2026-12-06',
      },
    )
    expect(byDateRange.map((t) => t.id)).toEqual(['t1'])
  })

  it('extracts sorted unique tags and calculates accurate totals', () => {
    expect(extractUniqueTags(sampleTransactions)).toEqual([
      'breakfast',
      'cafe',
      'commute',
      'monthly',
      'salary',
    ])

    const totals = calculateTotals(sampleTransactions)
    expect(totals).toEqual({
      totalIncome: 85000,
      totalExpenses: 1650,
      balance: 83350,
    })
  })
})

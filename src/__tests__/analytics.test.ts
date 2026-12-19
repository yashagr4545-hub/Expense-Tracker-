import { describe, expect, it } from 'vitest'
import { cloneDefaultCategories } from '../constants/defaultCategories'
import type { Transaction } from '../types/finance'
import {
  buildMonthlyTrendSeries,
  calculateCategoryBreakdown,
  calculateMonthlySummary,
  formatYearMonthLabel,
  getAvailableMonths,
} from '../utils/analytics'

const categories = cloneDefaultCategories()

const sampleTransactions: Transaction[] = [
  {
    id: 't1',
    type: 'income',
    amount: 75000.25,
    categoryId: 'cat-salary',
    date: '2026-12-01',
    note: 'Salary',
    tags: ['salary'],
    createdAt: '2026-12-01T09:00:00.000Z',
    updatedAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 't2',
    type: 'expense',
    amount: 0.1,
    categoryId: 'cat-food',
    date: '2026-12-05',
    note: 'Snack 1',
    tags: [],
    createdAt: '2026-12-05T09:00:00.000Z',
    updatedAt: '2026-12-05T09:00:00.000Z',
  },
  {
    id: 't3',
    type: 'expense',
    amount: 0.2,
    categoryId: 'cat-food',
    date: '2026-12-06',
    note: 'Snack 2',
    tags: [],
    createdAt: '2026-12-06T09:00:00.000Z',
    updatedAt: '2026-12-06T09:00:00.000Z',
  },
  {
    id: 't4',
    type: 'expense',
    amount: 1999.7,
    categoryId: 'cat-bills',
    date: '2026-12-08',
    note: 'Internet bill',
    tags: ['wifi'],
    createdAt: '2026-12-08T09:00:00.000Z',
    updatedAt: '2026-12-08T09:00:00.000Z',
  },
  {
    id: 't5',
    type: 'expense',
    amount: 5000,
    categoryId: 'cat-travel',
    date: '2026-10-15',
    note: 'Train ticket',
    tags: ['travel'],
    createdAt: '2026-10-15T09:00:00.000Z',
    updatedAt: '2026-10-15T09:00:00.000Z',
  },
]

describe('analytics calculations', () => {
  it('computes monthly income, expenses, and balance without floating-point drift', () => {
    const decSummary = calculateMonthlySummary(sampleTransactions, '2026-12')

    expect(decSummary).toEqual({
      yearMonth: '2026-12',
      totalIncome: 75000.25,
      totalExpenses: 2000,
      monthlyBalance: 73000.25,
      transactionCount: 4,
    })
  })

  it('handles months with zero transactions cleanly', () => {
    const emptySummary = calculateMonthlySummary(sampleTransactions, '2026-11')

    expect(emptySummary).toEqual({
      yearMonth: '2026-11',
      totalIncome: 0,
      totalExpenses: 0,
      monthlyBalance: 0,
      transactionCount: 0,
    })
  })

  it('computes sorted category-wise expense breakdown with percentages', () => {
    const breakdown = calculateCategoryBreakdown(sampleTransactions, categories, {
      yearMonth: '2026-12',
      type: 'expense',
    })

    expect(breakdown).toHaveLength(2)
    expect(breakdown[0]?.name).toBe('Bills')
    expect(breakdown[0]?.amount).toBe(1999.7)
    expect(breakdown[1]?.name).toBe('Food')
    expect(breakdown[1]?.amount).toBe(0.3)
    expect(breakdown[1]?.count).toBe(2)

    expect(
      calculateCategoryBreakdown(sampleTransactions, categories, {
        yearMonth: '2026-11',
      }),
    ).toEqual([])
  })

  it('builds a continuous multi-month trend series across year boundaries and zero months', () => {
    const series = buildMonthlyTrendSeries(sampleTransactions, '2026-02', 4)

    expect(series.map((p) => p.yearMonth)).toEqual([
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
    ])

    const decSeries = buildMonthlyTrendSeries(sampleTransactions, '2026-12', 3)
    expect(decSeries).toEqual([
      {
        yearMonth: '2026-10',
        label: formatYearMonthLabel('2026-10', 'short'),
        income: 0,
        expense: 5000,
        balance: -5000,
      },
      {
        yearMonth: '2026-11',
        label: formatYearMonthLabel('2026-11', 'short'),
        income: 0,
        expense: 0,
        balance: 0,
      },
      {
        yearMonth: '2026-12',
        label: formatYearMonthLabel('2026-12', 'short'),
        income: 75000.25,
        expense: 2000,
        balance: 73000.25,
      },
    ])
  })

  it('returns sorted available months including the current month', () => {
    expect(getAvailableMonths(sampleTransactions, '2026-12')).toEqual([
      '2026-12',
      '2026-10',
    ])
  })
})

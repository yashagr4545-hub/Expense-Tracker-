import type { Category } from '../types/finance'

export const DEFAULT_CATEGORIES: readonly Category[] = [
  {
    id: 'cat-food',
    name: 'Food',
    type: 'expense',
    color: '#f97316',
    isDefault: true,
  },
  {
    id: 'cat-travel',
    name: 'Travel',
    type: 'expense',
    color: '#0ea5e9',
    isDefault: true,
  },
  {
    id: 'cat-bills',
    name: 'Bills',
    type: 'expense',
    color: '#ef4444',
    isDefault: true,
  },
  {
    id: 'cat-shopping',
    name: 'Shopping',
    type: 'expense',
    color: '#a855f7',
    isDefault: true,
  },
  {
    id: 'cat-health',
    name: 'Healthcare',
    type: 'expense',
    color: '#14b8a6',
    isDefault: true,
  },
  {
    id: 'cat-entertainment',
    name: 'Entertainment',
    type: 'expense',
    color: '#ec4899',
    isDefault: true,
  },
  {
    id: 'cat-other-expense',
    name: 'Other Expense',
    type: 'expense',
    color: '#64748b',
    isDefault: true,
  },
  {
    id: 'cat-salary',
    name: 'Salary',
    type: 'income',
    color: '#10b981',
    isDefault: true,
  },
  {
    id: 'cat-freelance',
    name: 'Freelance',
    type: 'income',
    color: '#22c55e',
    isDefault: true,
  },
  {
    id: 'cat-investment',
    name: 'Investment',
    type: 'income',
    color: '#06b6d4',
    isDefault: true,
  },
  {
    id: 'cat-other-income',
    name: 'Other Income',
    type: 'income',
    color: '#84cc16',
    isDefault: true,
  },
] as const

export function cloneDefaultCategories(): Category[] {
  return DEFAULT_CATEGORIES.map((category) => ({ ...category }))
}

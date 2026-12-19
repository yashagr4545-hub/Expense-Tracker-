export type TransactionType = 'expense' | 'income'

export interface Category {
  id: string
  name: string
  type: TransactionType
  color: string
  isDefault: boolean
}

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  categoryId: string
  date: string
  note: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export type TransactionInput = Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>

export type CategoryInput = Omit<Category, 'id' | 'isDefault'>

export interface StorageData {
  version: 1
  transactions: Transaction[]
  categories: Category[]
  budgets?: Record<string, number>
}

export interface FilterState {
  search: string
  type: TransactionType | 'all'
  categoryId: string | 'all'
  tag: string | 'all'
  dateFrom: string
  dateTo: string
}

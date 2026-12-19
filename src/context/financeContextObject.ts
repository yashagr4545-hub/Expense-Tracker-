import { createContext } from 'react'
import type { RecoveryReason } from '../services/storage'
import type {
  Category,
  CategoryInput,
  StorageData,
  Transaction,
  TransactionInput,
} from '../types/finance'

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> }

export interface FinanceContextValue {
  transactions: Transaction[]
  categories: Category[]
  budgets: Record<string, number>
  recoveredFromCorruption: boolean
  recoveryReason?: RecoveryReason
  saveError: string | null
  dismissRecoveryNotice: () => void
  addTransaction: (input: TransactionInput) => ActionResult<Transaction>
  updateTransaction: (
    id: string,
    input: TransactionInput,
  ) => ActionResult<Transaction>
  deleteTransaction: (id: string) => ActionResult
  addCategory: (input: CategoryInput) => ActionResult<Category>
  deleteCategory: (id: string) => ActionResult
  setMonthlyBudget: (yearMonth: string, amount: number) => ActionResult
  loadDemoData: () => void
  importBackupData: (data: StorageData) => ActionResult
  resetAllData: () => void
}

export const FinanceContext = createContext<FinanceContextValue | null>(null)

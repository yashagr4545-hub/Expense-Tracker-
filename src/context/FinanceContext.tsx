import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import {
  FinanceContext,
  type ActionResult,
  type FinanceContextValue,
} from './financeContextObject'
import {
  createDefaultStorageData,
  createTransactionRecord,
  generateId,
  loadStorageData,
  saveStorageData,
  STORAGE_VERSION,
  type RecoveryReason,
} from '../services/storage'
import type {
  Category,
  CategoryInput,
  StorageData,
  Transaction,
  TransactionInput,
} from '../types/finance'
import {
  storageDataSchema,
  validateCategoryInput,
  validateTransactionInput,
} from '../validation/financeSchemas'

interface FinanceState {
  transactions: Transaction[]
  categories: Category[]
  budgets: Record<string, number>
  recoveredFromCorruption: boolean
  recoveryReason?: RecoveryReason
  saveError: string | null
}

type FinanceAction =
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'DELETE_CATEGORY'; payload: string }
  | { type: 'SET_BUDGET'; payload: { yearMonth: string; amount: number } }
  | { type: 'LOAD_DEMO_DATA'; payload: Transaction[] }
  | { type: 'IMPORT_DATA'; payload: StorageData }
  | { type: 'RESET_DATA'; payload: StorageData }
  | { type: 'SET_SAVE_ERROR'; payload: string | null }
  | { type: 'DISMISS_RECOVERY' }

function financeReducer(
  state: FinanceState,
  action: FinanceAction,
): FinanceState {
  switch (action.type) {
    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      }
    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((txn) =>
          txn.id === action.payload.id ? action.payload : txn,
        ),
      }
    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(
          (txn) => txn.id !== action.payload,
        ),
      }
    case 'ADD_CATEGORY':
      return {
        ...state,
        categories: [...state.categories, action.payload],
      }
    case 'DELETE_CATEGORY':
      return {
        ...state,
        categories: state.categories.filter((cat) => cat.id !== action.payload),
      }
    case 'SET_BUDGET':
      return {
        ...state,
        budgets: action.payload.amount > 0
          ? { ...state.budgets, [action.payload.yearMonth]: action.payload.amount }
          : Object.fromEntries(Object.entries(state.budgets).filter(([month]) => month !== action.payload.yearMonth)),
      }
    case 'LOAD_DEMO_DATA':
      return { ...state, transactions: [...action.payload, ...state.transactions] }
    case 'IMPORT_DATA':
      return {
        ...state,
        transactions: action.payload.transactions,
        categories: action.payload.categories,
        budgets: action.payload.budgets ?? {},
        recoveredFromCorruption: false,
        recoveryReason: undefined,
      }
    case 'RESET_DATA':
      return {
        transactions: action.payload.transactions,
        categories: action.payload.categories,
        budgets: action.payload.budgets ?? {},
        recoveredFromCorruption: false,
        saveError: null,
      }
    case 'SET_SAVE_ERROR':
      return {
        ...state,
        saveError: action.payload,
      }
    case 'DISMISS_RECOVERY':
      return {
        ...state,
        recoveredFromCorruption: false,
        recoveryReason: undefined,
      }
  }
}

function initFinanceState(storage?: Storage): FinanceState {
  const loaded = loadStorageData(storage)
  return {
    transactions: loaded.data.transactions,
    categories: loaded.data.categories,
    budgets: loaded.data.budgets ?? {},
    recoveredFromCorruption: loaded.recovered,
    recoveryReason: loaded.reason,
    saveError: null,
  }
}

export interface FinanceProviderProps {
  children: ReactNode
  storage?: Storage
}

export function FinanceProvider({ children, storage }: FinanceProviderProps) {
  const [state, dispatch] = useReducer(financeReducer, storage, initFinanceState)

  useEffect(() => {
    const result = saveStorageData(
      {
        version: STORAGE_VERSION,
        transactions: state.transactions,
        categories: state.categories,
        budgets: state.budgets,
      },
      storage,
    )
    const nextError = result.ok ? null : result.error
    if (nextError !== state.saveError) {
      dispatch({ type: 'SET_SAVE_ERROR', payload: nextError })
    }
  }, [state.transactions, state.categories, state.budgets, state.saveError, storage])

  const addTransaction = useCallback(
    (input: TransactionInput): ActionResult<Transaction> => {
      const validation = validateTransactionInput(input)
      if (!validation.success) {
        const firstError =
          Object.values(validation.errors)[0] ?? 'Invalid transaction details'
        return {
          ok: false,
          error: firstError,
          fieldErrors: validation.errors,
        }
      }

      const categoryExists = state.categories.some(
        (category) =>
          category.id === validation.data.categoryId &&
          category.type === validation.data.type,
      )
      if (!categoryExists) {
        return {
          ok: false,
          error: 'Selected category does not match transaction type',
          fieldErrors: {
            categoryId: 'Selected category does not match transaction type',
          },
        }
      }

      const record = createTransactionRecord(validation.data)
      dispatch({ type: 'ADD_TRANSACTION', payload: record })
      return { ok: true, data: record }
    },
    [state.categories],
  )

  const setMonthlyBudget = useCallback((yearMonth: string, amount: number) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(yearMonth) || !Number.isFinite(amount) || amount < 0) {
      return { ok: false as const, error: 'Enter a valid month and budget amount.' }
    }
    dispatch({ type: 'SET_BUDGET', payload: { yearMonth, amount } })
    return { ok: true as const, data: undefined }
  }, [])

  const loadDemoData = useCallback(() => {
    const today = new Date()
    const isoDate = (daysAgo: number) => {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }
    const entries: TransactionInput[] = [
      { type: 'income', amount: 12000, categoryId: 'cat-other-income', date: isoDate(2), note: 'Monthly pocket money', tags: ['demo'] },
      { type: 'expense', amount: 1800, categoryId: 'cat-bills', date: isoDate(2), note: 'Hostel contribution', tags: ['demo'] },
      { type: 'expense', amount: 420, categoryId: 'cat-food', date: isoDate(1), note: 'Mess and chai', tags: ['demo'] },
      { type: 'expense', amount: 160, categoryId: 'cat-travel', date: isoDate(0), note: 'Bus and metro', tags: ['demo'] },
      { type: 'expense', amount: 299, categoryId: 'cat-bills', date: isoDate(0), note: 'Mobile recharge', tags: ['demo'] },
    ]
    const records = entries.map((entry) => createTransactionRecord(entry))
    dispatch({ type: 'LOAD_DEMO_DATA', payload: records })
  }, [])

  const updateTransaction = useCallback(
    (id: string, input: TransactionInput): ActionResult<Transaction> => {
      const existing = state.transactions.find((txn) => txn.id === id)
      if (!existing) {
        return { ok: false, error: 'Transaction not found' }
      }

      const validation = validateTransactionInput(input)
      if (!validation.success) {
        const firstError =
          Object.values(validation.errors)[0] ?? 'Invalid transaction details'
        return {
          ok: false,
          error: firstError,
          fieldErrors: validation.errors,
        }
      }

      const categoryExists = state.categories.some(
        (category) =>
          category.id === validation.data.categoryId &&
          category.type === validation.data.type,
      )
      if (!categoryExists) {
        return {
          ok: false,
          error: 'Selected category does not match transaction type',
          fieldErrors: {
            categoryId: 'Selected category does not match transaction type',
          },
        }
      }

      const updated: Transaction = {
        ...existing,
        ...validation.data,
        tags: [...validation.data.tags],
        updatedAt: new Date().toISOString(),
      }
      dispatch({ type: 'UPDATE_TRANSACTION', payload: updated })
      return { ok: true, data: updated }
    },
    [state.transactions, state.categories],
  )

  const deleteTransaction = useCallback(
    (id: string): ActionResult => {
      const exists = state.transactions.some((txn) => txn.id === id)
      if (!exists) {
        return { ok: false, error: 'Transaction not found' }
      }
      dispatch({ type: 'DELETE_TRANSACTION', payload: id })
      return { ok: true, data: undefined }
    },
    [state.transactions],
  )

  const addCategory = useCallback(
    (input: CategoryInput): ActionResult<Category> => {
      const validation = validateCategoryInput(input)
      if (!validation.success) {
        const firstError =
          Object.values(validation.errors)[0] ?? 'Invalid category details'
        return {
          ok: false,
          error: firstError,
          fieldErrors: validation.errors,
        }
      }

      const duplicate = state.categories.some(
        (category) =>
          category.type === validation.data.type &&
          category.name.toLowerCase() === validation.data.name.toLowerCase(),
      )
      if (duplicate) {
        return {
          ok: false,
          error: 'A category with this name already exists',
          fieldErrors: { name: 'A category with this name already exists' },
        }
      }

      const newCategory: Category = {
        id: generateId('cat'),
        name: validation.data.name,
        type: validation.data.type,
        color: validation.data.color,
        isDefault: false,
      }
      dispatch({ type: 'ADD_CATEGORY', payload: newCategory })
      return { ok: true, data: newCategory }
    },
    [state.categories],
  )

  const deleteCategory = useCallback(
    (id: string): ActionResult => {
      const target = state.categories.find((cat) => cat.id === id)
      if (!target) {
        return { ok: false, error: 'Category not found' }
      }
      if (target.isDefault) {
        return { ok: false, error: 'Default categories cannot be deleted' }
      }
      const inUse = state.transactions.some((txn) => txn.categoryId === id)
      if (inUse) {
        return {
          ok: false,
          error: 'Cannot delete a category that has existing transactions',
        }
      }
      dispatch({ type: 'DELETE_CATEGORY', payload: id })
      return { ok: true, data: undefined }
    },
    [state.categories, state.transactions],
  )

  const importBackupData = useCallback(
    (data: StorageData): ActionResult => {
      const validated = storageDataSchema.safeParse(data)
      if (!validated.success) {
        return { ok: false, error: 'Backup data failed schema validation' }
      }
      const saved = saveStorageData(validated.data, storage)
      if (!saved.ok) {
        return { ok: false, error: saved.error }
      }
      dispatch({ type: 'IMPORT_DATA', payload: validated.data })
      return { ok: true, data: undefined }
    },
    [storage],
  )

  const resetAllData = useCallback(() => {
    const fresh = createDefaultStorageData()
    saveStorageData(fresh, storage)
    dispatch({ type: 'RESET_DATA', payload: fresh })
  }, [storage])

  const dismissRecoveryNotice = useCallback(() => {
    dispatch({ type: 'DISMISS_RECOVERY' })
  }, [])

  const value = useMemo<FinanceContextValue>(
    () => ({
      transactions: state.transactions,
      categories: state.categories,
      budgets: state.budgets,
      recoveredFromCorruption: state.recoveredFromCorruption,
      recoveryReason: state.recoveryReason,
      saveError: state.saveError,
      dismissRecoveryNotice,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      deleteCategory,
      setMonthlyBudget,
      loadDemoData,
      importBackupData,
      resetAllData,
    }),
    [
      state.transactions,
      state.categories,
      state.budgets,
      state.recoveredFromCorruption,
      state.recoveryReason,
      state.saveError,
      dismissRecoveryNotice,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      deleteCategory,
      setMonthlyBudget,
      loadDemoData,
      importBackupData,
      resetAllData,
    ],
  )

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  )
}

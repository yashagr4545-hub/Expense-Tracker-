import { cloneDefaultCategories } from '../constants/defaultCategories'
import type {
  StorageData,
  Transaction,
  TransactionInput,
} from '../types/finance'
import {
  storageDataSchema,
  validateTransactionInput,
} from '../validation/financeSchemas'

export const STORAGE_KEY = 'penny_track_data_v1'
export const STORAGE_VERSION = 1 as const

export type RecoveryReason =
  | 'corrupted_json'
  | 'invalid_schema'
  | 'storage_unavailable'

export interface LoadStorageResult {
  data: StorageData
  recovered: boolean
  reason?: RecoveryReason
}

export type SaveStorageResult =
  | { ok: true }
  | { ok: false; error: string }

export type StorageMutationResult<T> =
  | { ok: true; data: T; storageData: StorageData }
  | { ok: false; error: string }

export function createDefaultStorageData(): StorageData {
  return {
    version: STORAGE_VERSION,
    transactions: [],
    categories: cloneDefaultCategories(),
    budgets: {},
  }
}

function getBrowserStorage(storage?: Storage): Storage | null {
  if (storage) {
    return storage
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage
    }
  } catch {
    return null
  }
  return null
}

export function generateId(prefix: string): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function createTransactionRecord(
  input: TransactionInput,
  now: Date = new Date(),
): Transaction {
  const timestamp = now.toISOString()
  return {
    id: generateId('txn'),
    type: input.type,
    amount: input.amount,
    categoryId: input.categoryId,
    date: input.date,
    note: input.note,
    tags: [...input.tags],
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

export function saveStorageData(
  data: StorageData,
  storage?: Storage,
): SaveStorageResult {
  const parsed = storageDataSchema.safeParse(data)
  if (!parsed.success) {
    return { ok: false, error: 'Invalid storage payload' }
  }

  const target = getBrowserStorage(storage)
  if (!target) {
    return { ok: false, error: 'LocalStorage is unavailable' }
  }

  try {
    target.setItem(STORAGE_KEY, JSON.stringify(parsed.data))
    return { ok: true }
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to persist data to LocalStorage'
    return { ok: false, error: message }
  }
}

export function loadStorageData(storage?: Storage): LoadStorageResult {
  const target = getBrowserStorage(storage)
  if (!target) {
    return {
      data: createDefaultStorageData(),
      recovered: false,
      reason: 'storage_unavailable',
    }
  }

  let raw: string | null = null
  try {
    raw = target.getItem(STORAGE_KEY)
  } catch {
    return {
      data: createDefaultStorageData(),
      recovered: false,
      reason: 'storage_unavailable',
    }
  }

  if (raw === null) {
    const initial = createDefaultStorageData()
    saveStorageData(initial, target)
    return { data: initial, recovered: false }
  }

  let parsedJson: unknown
  try {
    parsedJson = JSON.parse(raw)
  } catch {
    const fallback = createDefaultStorageData()
    saveStorageData(fallback, target)
    return {
      data: fallback,
      recovered: true,
      reason: 'corrupted_json',
    }
  }

  const validated = storageDataSchema.safeParse(parsedJson)
  if (!validated.success) {
    const fallback = createDefaultStorageData()
    saveStorageData(fallback, target)
    return {
      data: fallback,
      recovered: true,
      reason: 'invalid_schema',
    }
  }

  const normalizedData: StorageData = {
    version: STORAGE_VERSION,
    transactions: validated.data.transactions,
    categories:
      validated.data.categories.length > 0
        ? validated.data.categories
        : cloneDefaultCategories(),
    budgets: validated.data.budgets ?? {},
  }

  return { data: normalizedData, recovered: false }
}

export function addTransactionToStorage(
  input: TransactionInput,
  storage?: Storage,
): StorageMutationResult<Transaction> {
  const validation = validateTransactionInput(input)
  if (!validation.success) {
    const firstError =
      Object.values(validation.errors)[0] ?? 'Invalid transaction input'
    return { ok: false, error: firstError }
  }

  const loaded = loadStorageData(storage)
  const categoryExists = loaded.data.categories.some(
    (category) =>
      category.id === validation.data.categoryId &&
      category.type === validation.data.type,
  )
  if (!categoryExists) {
    return {
      ok: false,
      error: 'Selected category does not exist for this transaction type',
    }
  }

  const record = createTransactionRecord(validation.data)
  const nextData: StorageData = {
    ...loaded.data,
    transactions: [record, ...loaded.data.transactions],
  }

  const saved = saveStorageData(nextData, storage)
  if (!saved.ok) {
    return { ok: false, error: saved.error }
  }

  return { ok: true, data: record, storageData: nextData }
}

export function updateTransactionInStorage(
  id: string,
  input: TransactionInput,
  storage?: Storage,
): StorageMutationResult<Transaction> {
  const validation = validateTransactionInput(input)
  if (!validation.success) {
    const firstError =
      Object.values(validation.errors)[0] ?? 'Invalid transaction input'
    return { ok: false, error: firstError }
  }

  const loaded = loadStorageData(storage)
  const existing = loaded.data.transactions.find((txn) => txn.id === id)
  if (!existing) {
    return { ok: false, error: 'Transaction not found' }
  }

  const categoryExists = loaded.data.categories.some(
    (category) =>
      category.id === validation.data.categoryId &&
      category.type === validation.data.type,
  )
  if (!categoryExists) {
    return {
      ok: false,
      error: 'Selected category does not exist for this transaction type',
    }
  }

  const updated: Transaction = {
    ...existing,
    ...validation.data,
    tags: [...validation.data.tags],
    updatedAt: new Date().toISOString(),
  }

  const nextData: StorageData = {
    ...loaded.data,
    transactions: loaded.data.transactions.map((txn) =>
      txn.id === id ? updated : txn,
    ),
  }

  const saved = saveStorageData(nextData, storage)
  if (!saved.ok) {
    return { ok: false, error: saved.error }
  }

  return { ok: true, data: updated, storageData: nextData }
}

export function deleteTransactionFromStorage(
  id: string,
  storage?: Storage,
): StorageMutationResult<null> {
  const loaded = loadStorageData(storage)
  const exists = loaded.data.transactions.some((txn) => txn.id === id)
  if (!exists) {
    return { ok: false, error: 'Transaction not found' }
  }

  const nextData: StorageData = {
    ...loaded.data,
    transactions: loaded.data.transactions.filter((txn) => txn.id !== id),
  }

  const saved = saveStorageData(nextData, storage)
  if (!saved.ok) {
    return { ok: false, error: saved.error }
  }

  return { ok: true, data: null, storageData: nextData }
}

export type BackupParseResult =
  | { ok: true; data: StorageData }
  | { ok: false; error: string }

export function serializeBackupData(data: StorageData): string {
  const validated = storageDataSchema.safeParse(data)
  if (!validated.success) {
    throw new Error('Cannot export invalid storage data')
  }
  return JSON.stringify(validated.data, null, 2)
}

export function parseAndValidateBackup(rawJson: string): BackupParseResult {
  if (!rawJson.trim()) {
    return { ok: false, error: 'Selected file is empty.' }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(rawJson)
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON file. Please choose a valid Penny Track backup.',
    }
  }

  const validated = storageDataSchema.safeParse(parsed)
  if (!validated.success) {
    return {
      ok: false,
      error:
        'Backup file format is invalid or missing required Penny Track v1 fields.',
    }
  }

  if (validated.data.categories.length === 0) {
    return {
      ok: false,
      error: 'Backup file must contain at least one category.',
    }
  }

  const categoryIds = new Set(validated.data.categories.map((cat) => cat.id))
  const hasOrphanCategory = validated.data.transactions.some(
    (txn) => !categoryIds.has(txn.categoryId),
  )
  if (hasOrphanCategory) {
    return {
      ok: false,
      error:
        'Backup file contains transactions referencing unknown categories.',
    }
  }

  return { ok: true, data: validated.data }
}

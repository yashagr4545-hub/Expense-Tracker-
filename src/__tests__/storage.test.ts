import { beforeEach, describe, expect, it } from 'vitest'
import {
  addTransactionToStorage,
  deleteTransactionFromStorage,
  loadStorageData,
  saveStorageData,
  STORAGE_KEY,
  updateTransactionInStorage,
} from '../services/storage'

describe('LocalStorage persistence service', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('seeds default categories aligned with PDF on initial load', () => {
    const result = loadStorageData()

    expect(result.recovered).toBe(false)
    expect(result.data.version).toBe(1)
    expect(result.data.transactions).toEqual([])

    const categoryNames = result.data.categories.map((cat) => cat.name)
    expect(categoryNames).toEqual(
      expect.arrayContaining(['Food', 'Travel', 'Bills', 'Shopping', 'Salary']),
    )
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull()
  })

  it('adds, updates, and deletes transactions persistently', () => {
    const added = addTransactionToStorage({
      type: 'expense',
      amount: 450,
      categoryId: 'cat-food',
      date: '2026-12-10',
      note: 'Dinner',
      tags: ['dinner', 'friends'],
    })
    expect(added.ok).toBe(true)
    if (!added.ok) return

    const afterAdd = loadStorageData()
    expect(afterAdd.data.transactions).toHaveLength(1)
    expect(afterAdd.data.transactions[0]?.amount).toBe(450)

    const updated = updateTransactionInStorage(added.data.id, {
      type: 'expense',
      amount: 525.5,
      categoryId: 'cat-bills',
      date: '2026-12-10',
      note: 'Electricity bill',
      tags: ['utility'],
    })
    expect(updated.ok).toBe(true)

    const afterUpdate = loadStorageData()
    expect(afterUpdate.data.transactions[0]?.amount).toBe(525.5)
    expect(afterUpdate.data.transactions[0]?.categoryId).toBe('cat-bills')
    expect(afterUpdate.data.transactions[0]?.note).toBe('Electricity bill')

    const deleted = deleteTransactionFromStorage(added.data.id)
    expect(deleted.ok).toBe(true)

    const afterDelete = loadStorageData()
    expect(afterDelete.data.transactions).toHaveLength(0)
  })

  it('recovers gracefully from corrupted JSON in LocalStorage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{corrupted-json-payload')

    const result = loadStorageData()

    expect(result.recovered).toBe(true)
    expect(result.reason).toBe('corrupted_json')
    expect(result.data.version).toBe(1)
    expect(result.data.transactions).toEqual([])
    expect(result.data.categories.length).toBeGreaterThan(0)
  })

  it('recovers gracefully from invalid schema data in LocalStorage', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 99,
        transactions: [{ id: 'bad', amount: -100 }],
        categories: [],
      }),
    )

    const result = loadStorageData()

    expect(result.recovered).toBe(true)
    expect(result.reason).toBe('invalid_schema')
    expect(result.data.version).toBe(1)
    expect(result.data.transactions).toEqual([])
  })

  it('returns an error instead of throwing when storage quota fails', () => {
    const mockStorage: Storage = {
      length: 0,
      clear: () => {},
      getItem: () => null,
      key: () => null,
      removeItem: () => {},
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    }

    const loaded = loadStorageData(mockStorage)
    const saveResult = saveStorageData(loaded.data, mockStorage)

    expect(saveResult.ok).toBe(false)
    if (!saveResult.ok) {
      expect(saveResult.error).toContain('QuotaExceededError')
    }
  })
})

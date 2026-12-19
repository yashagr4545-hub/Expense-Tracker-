import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { FinanceProvider } from '../context/FinanceContext'
import { useFinance } from '../hooks/useFinance'
import { STORAGE_KEY } from '../services/storage'

function wrapper({ children }: { children: ReactNode }) {
  return <FinanceProvider>{children}</FinanceProvider>
}

describe('FinanceContext state & persistence', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('supports adding, editing, and deleting transactions with persistence', () => {
    const { result, unmount } = renderHook(() => useFinance(), { wrapper })

    expect(result.current.transactions).toHaveLength(0)

    let createdId = ''
    act(() => {
      const addRes = result.current.addTransaction({
        type: 'income',
        amount: 75000,
        categoryId: 'cat-salary',
        date: '2026-12-01',
        note: 'Monthly salary',
        tags: ['salary'],
      })
      expect(addRes.ok).toBe(true)
      if (addRes.ok) {
        createdId = addRes.data.id
      }
    })

    expect(result.current.transactions).toHaveLength(1)
    expect(result.current.transactions[0]?.amount).toBe(75000)

    act(() => {
      const updateRes = result.current.updateTransaction(createdId, {
        type: 'income',
        amount: 80000,
        categoryId: 'cat-salary',
        date: '2026-12-01',
        note: 'Monthly salary + bonus',
        tags: ['salary', 'bonus'],
      })
      expect(updateRes.ok).toBe(true)
    })

    expect(result.current.transactions[0]?.amount).toBe(80000)
    expect(result.current.transactions[0]?.tags).toEqual(['salary', 'bonus'])

    // Verify data survives provider remount
    unmount()
    const remounted = renderHook(() => useFinance(), { wrapper })
    expect(remounted.result.current.transactions).toHaveLength(1)
    expect(remounted.result.current.transactions[0]?.note).toBe(
      'Monthly salary + bonus',
    )

    act(() => {
      const delRes = remounted.result.current.deleteTransaction(createdId)
      expect(delRes.ok).toBe(true)
    })
    expect(remounted.result.current.transactions).toHaveLength(0)
  })

  it('manages custom categories and protects default or in-use categories', () => {
    const { result } = renderHook(() => useFinance(), { wrapper })

    let customCatId = ''
    act(() => {
      const addCat = result.current.addCategory({
        name: 'Subscriptions',
        type: 'expense',
        color: '#6366f1',
      })
      expect(addCat.ok).toBe(true)
      if (addCat.ok) {
        customCatId = addCat.data.id
      }
    })

    // Cannot delete default category
    act(() => {
      const delDefault = result.current.deleteCategory('cat-food')
      expect(delDefault.ok).toBe(false)
    })

    // Add transaction under custom category, then verify deletion is blocked
    act(() => {
      result.current.addTransaction({
        type: 'expense',
        amount: 499,
        categoryId: customCatId,
        date: '2026-12-05',
        note: 'Streaming plan',
        tags: ['monthly'],
      })
    })

    act(() => {
      const delInUse = result.current.deleteCategory(customCatId)
      expect(delInUse.ok).toBe(false)
    })
  })

  it('exposes and dismisses corruption recovery notice', () => {
    window.localStorage.setItem(STORAGE_KEY, 'not-valid-json')

    const { result } = renderHook(() => useFinance(), { wrapper })

    expect(result.current.recoveredFromCorruption).toBe(true)
    expect(result.current.recoveryReason).toBe('corrupted_json')

    act(() => {
      result.current.dismissRecoveryNotice()
    })

    expect(result.current.recoveredFromCorruption).toBe(false)
  })
})

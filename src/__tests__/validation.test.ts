import { describe, expect, it } from 'vitest'
import {
  normalizeTags,
  validateCategoryInput,
  validateTransactionInput,
} from '../validation/financeSchemas'

describe('finance validation schemas', () => {
  it('validates and normalizes valid transaction input', () => {
    const result = validateTransactionInput({
      type: 'expense',
      amount: 149.999,
      categoryId: 'cat-food',
      date: '2026-12-10',
      note: '  Lunch with team  ',
      tags: [' Food ', 'food', 'Office', ''],
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.amount).toBe(150)
      expect(result.data.note).toBe('Lunch with team')
      expect(result.data.tags).toEqual(['Food', 'Office'])
    }
  })

  it('rejects non-positive amounts and invalid calendar dates', () => {
    const result = validateTransactionInput({
      type: 'expense',
      amount: 0,
      categoryId: '',
      date: '2026-02-30',
      note: 'Invalid',
      tags: [],
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors.amount).toBeTruthy()
      expect(result.errors.categoryId).toBeTruthy()
      expect(result.errors.date).toBeTruthy()
    }
  })

  it('deduplicates tags case-insensitively while preserving order', () => {
    expect(normalizeTags([' Work ', 'work', 'Travel', '  ', 'TRAVEL'])).toEqual([
      'Work',
      'Travel',
    ])
  })

  it('validates category input and rejects invalid hex colors', () => {
    const valid = validateCategoryInput({
      name: '  Groceries  ',
      type: 'expense',
      color: '#16a34a',
    })
    expect(valid.success).toBe(true)
    if (valid.success) {
      expect(valid.data.name).toBe('Groceries')
    }

    const invalid = validateCategoryInput({
      name: '',
      type: 'expense',
      color: 'red',
    })
    expect(invalid.success).toBe(false)
    if (!invalid.success) {
      expect(invalid.errors.name).toBeTruthy()
      expect(invalid.errors.color).toBeTruthy()
    }
  })
})

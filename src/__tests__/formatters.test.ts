import { describe, expect, it } from 'vitest'
import {
  formatCompactINR,
  formatDisplayDate,
  formatINR,
  getTodayISODate,
  roundCurrency,
} from '../utils/formatters'

describe('formatters', () => {
  it('formats INR amounts using the Indian numbering system', () => {
    expect(formatINR(100000)).toBe('₹1,00,000.00')
    expect(formatINR(1234567.89)).toBe('₹12,34,567.89')
    expect(formatINR(0)).toBe('₹0.00')
    expect(formatINR(-2500.5)).toBe('-₹2,500.50')
    expect(formatINR(100000, { showDecimals: false })).toBe('₹1,00,000')
  })

  it('formats compact INR values using Indian units', () => {
    expect(formatCompactINR(0)).toBe('₹0')
    expect(formatCompactINR(850)).toBe('₹850')
    expect(formatCompactINR(12500)).toBe('₹12.5k')
    expect(formatCompactINR(150000)).toBe('₹1.5L')
    expect(formatCompactINR(20000000)).toBe('₹2Cr')
  })

  it('rounds floating-point currency values safely', () => {
    expect(roundCurrency(0.1 + 0.2)).toBe(0.3)
    expect(roundCurrency(19.999)).toBe(20)
    expect(roundCurrency(-0)).toBe(0)
    expect(roundCurrency(Number.NaN)).toBe(0)
  })

  it('formats valid ISO calendar dates and preserves invalid strings', () => {
    expect(formatDisplayDate('2026-12-10')).toBe('10 Dec 2026')
    expect(formatDisplayDate('2026-02-30')).toBe('2026-02-30')
    expect(formatDisplayDate('not-a-date')).toBe('not-a-date')
  })

  it('returns YYYY-MM-DD for getTodayISODate', () => {
    const sampleDate = new Date(2026, 0, 5) // 5 Jan 2026
    expect(getTodayISODate(sampleDate)).toBe('2026-01-05')
  })
})

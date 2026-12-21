import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { STORAGE_KEY } from '../services/storage'
import { getTodayISODate } from '../utils/formatters'

describe('Dashboard & Visual Insights', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('displays empty states when no transactions exist', () => {
    render(<App />)

    expect(
      screen.getByRole('region', { name: /financial summary cards/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/your spending map starts with one expense/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/your six-month story will appear here/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/no transactions yet/i)).toBeInTheDocument()
  })

  it('updates summary cards, category breakdown, and recent transactions automatically on add', () => {
    render(<App />)

    // Add income for today
    fireEvent.click(screen.getByRole('button', { name: /add transaction/i }))
    let dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: /^income$/i }))
    fireEvent.change(within(dialog).getByLabelText(/amount/i), {
      target: { value: '100000' },
    })
    fireEvent.change(within(dialog).getByLabelText(/date/i), {
      target: { value: getTodayISODate() },
    })
    fireEvent.change(within(dialog).getByLabelText(/note/i), {
      target: { value: 'Salary credit' },
    })
    fireEvent.click(
      within(dialog).getByRole('button', { name: /add transaction/i }),
    )

    // Add expense for today
    fireEvent.click(screen.getByRole('button', { name: /add transaction/i }))
    dialog = screen.getByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/amount/i), {
      target: { value: '2500' },
    })
    fireEvent.change(within(dialog).getByLabelText(/date/i), {
      target: { value: getTodayISODate() },
    })
    fireEvent.change(within(dialog).getByLabelText(/note/i), {
      target: { value: 'Grocery haul' },
    })
    fireEvent.click(
      within(dialog).getByRole('button', { name: /add transaction/i }),
    )

    fireEvent.change(screen.getByLabelText(/set your monthly budget/i), {
      target: { value: '10000' },
    })
    fireEvent.click(screen.getByRole('button', { name: /save budget/i }))
    const budget = screen.getByRole('region', { name: /monthly budget/i })
    expect(within(budget).getByText('₹7,500.00 available this month')).toBeInTheDocument()
    expect(within(budget).getByRole('progressbar', { name: /budget used/i })).toHaveAttribute('aria-valuenow', '25')
    const storedBudget = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? '{}',
    )
    expect(storedBudget.budgets[getTodayISODate().slice(0, 7)]).toBe(10000)

    const summary = screen.getByRole('region', {
      name: /financial summary cards/i,
    })
    expect(within(summary).getByText('₹1,00,000.00')).toBeInTheDocument()
    expect(within(summary).getAllByText('₹2,500.00').length).toBeGreaterThan(0)
    expect(within(summary).getByText('₹97,500.00')).toBeInTheDocument()

    const breakdownSection = screen.getByRole('region', {
      name: /category spending breakdown/i,
    })
    expect(within(breakdownSection).getByText('Food')).toBeInTheDocument()
    expect(within(breakdownSection).getByText('100% of spend')).toBeInTheDocument()

    expect(screen.getByText('Salary credit')).toBeInTheDocument()
    expect(screen.getByText('Grocery haul')).toBeInTheDocument()

    // View all switches to Transactions view
    fireEvent.click(screen.getByRole('button', { name: /view all/i }))
    expect(
      screen.getByRole('region', { name: /transactions list/i }),
    ).toBeInTheDocument()
  })

  it('loads persisted LocalStorage data and updates summary when switching months', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        categories: [
          {
            id: 'cat-food',
            name: 'Food',
            type: 'expense',
            color: '#f97316',
            isDefault: true,
          },
          {
            id: 'cat-salary',
            name: 'Salary',
            type: 'income',
            color: '#10b981',
            isDefault: true,
          },
        ],
        transactions: [
          {
            id: 't-old',
            type: 'expense',
            amount: 3200,
            categoryId: 'cat-food',
            date: '2026-10-12',
            note: 'October dinner',
            tags: [],
            createdAt: '2026-10-12T10:00:00.000Z',
            updatedAt: '2026-10-12T10:00:00.000Z',
          },
        ],
      }),
    )

    render(<App />)

    const monthSelect = screen.getByLabelText(/select dashboard month/i)
    fireEvent.change(monthSelect, { target: { value: '2026-10' } })

    const summary = screen.getByRole('region', {
      name: /financial summary cards/i,
    })
    expect(within(summary).getByText('-₹3,200.00')).toBeInTheDocument()
    expect(
      within(
        screen.getByRole('region', { name: /category spending breakdown/i }),
      ).getByText('Food'),
    ).toBeInTheDocument()
  })
})

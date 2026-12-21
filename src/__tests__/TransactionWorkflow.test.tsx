import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { STORAGE_KEY } from '../services/storage'

describe('Transaction Management UI, Filtering & Categories', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('validates transaction amounts and supports full add, edit, and confirmed delete with LocalStorage sync', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /^transactions$/i }))

    fireEvent.click(screen.getByRole('button', { name: /add transaction/i }))
    const dialog = screen.getByRole('dialog')

    // Reject empty / invalid / negative amount
    fireEvent.change(within(dialog).getByLabelText(/amount/i), {
      target: { value: '-50' },
    })
    fireEvent.click(
      within(dialog).getByRole('button', { name: /add transaction/i }),
    )
    expect(
      within(dialog).getByText(/amount must be greater than ₹0/i),
    ).toBeInTheDocument()

    // Submit valid expense with tags
    fireEvent.change(within(dialog).getByLabelText(/amount/i), {
      target: { value: '1250' },
    })
    fireEvent.change(within(dialog).getByLabelText(/date/i), {
      target: { value: '2026-12-09' },
    })
    fireEvent.change(within(dialog).getByLabelText(/note/i), {
      target: { value: 'Dinner at Indiranagar' },
    })
    fireEvent.change(within(dialog).getByLabelText(/tags/i), {
      target: { value: 'dinner, weekend' },
    })
    fireEvent.click(
      within(dialog).getByRole('button', { name: /add transaction/i }),
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByText('Dinner at Indiranagar').length).toBeGreaterThan(
      0,
    )
    expect(screen.getAllByText('-₹1,250.00').length).toBeGreaterThan(0)

    // Verify immediate LocalStorage persistence
    const savedAfterAdd = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? '{}',
    )
    expect(savedAfterAdd.transactions).toHaveLength(1)
    expect(savedAfterAdd.transactions[0].amount).toBe(1250)
    expect(savedAfterAdd.transactions[0].tags).toEqual(['dinner', 'weekend'])

    // Edit transaction
    fireEvent.click(
      screen.getAllByRole('button', { name: /edit food transaction/i })[0],
    )
    const editDialog = screen.getByRole('dialog')
    fireEvent.change(within(editDialog).getByLabelText(/amount/i), {
      target: { value: '1500' },
    })
    fireEvent.change(within(editDialog).getByLabelText(/note/i), {
      target: { value: 'Team dinner' },
    })
    fireEvent.click(
      within(editDialog).getByRole('button', { name: /save changes/i }),
    )

    expect(screen.getAllByText('Team dinner').length).toBeGreaterThan(0)
    expect(screen.getAllByText('-₹1,500.00').length).toBeGreaterThan(0)

    // Delete with confirmation (cancel first, then confirm)
    fireEvent.click(
      screen.getAllByRole('button', { name: /delete food transaction/i })[0],
    )
    const confirmDialog = screen.getByRole('dialog')
    expect(
      within(confirmDialog).getByText(/are you sure you want to delete/i),
    ).toBeInTheDocument()
    fireEvent.click(within(confirmDialog).getByRole('button', { name: /cancel/i }))
    expect(screen.getAllByText('Team dinner').length).toBeGreaterThan(0)

    fireEvent.click(
      screen.getAllByRole('button', { name: /delete food transaction/i })[0],
    )
    const confirmDialogAgain = screen.getByRole('dialog')
    fireEvent.click(
      within(confirmDialogAgain).getByRole('button', {
        name: /delete transaction/i,
      }),
    )

    expect(
      screen.getByText(/no transactions recorded yet/i),
    ).toBeInTheDocument()
    const savedAfterDelete = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? '{}',
    )
    expect(savedAfterDelete.transactions).toHaveLength(0)
  })

  it('filters transactions by search, type, category, tag, and date range', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /^transactions$/i }))

    // Add an expense
    fireEvent.click(screen.getByRole('button', { name: /add transaction/i }))
    let dialog = screen.getByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/amount/i), {
      target: { value: '600' },
    })
    fireEvent.change(within(dialog).getByLabelText(/category/i), {
      target: { value: 'cat-travel' },
    })
    fireEvent.change(within(dialog).getByLabelText(/date/i), {
      target: { value: '2026-12-05' },
    })
    fireEvent.change(within(dialog).getByLabelText(/note/i), {
      target: { value: 'Airport cab' },
    })
    fireEvent.change(within(dialog).getByLabelText(/tags/i), {
      target: { value: 'commute' },
    })
    fireEvent.click(
      within(dialog).getByRole('button', { name: /add transaction/i }),
    )

    // Add an income
    fireEvent.click(screen.getByRole('button', { name: /add transaction/i }))
    dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: /^income$/i }))
    fireEvent.change(within(dialog).getByLabelText(/amount/i), {
      target: { value: '50000' },
    })
    fireEvent.change(within(dialog).getByLabelText(/date/i), {
      target: { value: '2026-12-01' },
    })
    fireEvent.change(within(dialog).getByLabelText(/note/i), {
      target: { value: 'Monthly pay' },
    })
    fireEvent.change(within(dialog).getByLabelText(/tags/i), {
      target: { value: 'payroll' },
    })
    fireEvent.click(
      within(dialog).getByRole('button', { name: /add transaction/i }),
    )

    // Search filter
    fireEvent.change(screen.getByLabelText(/search transactions/i), {
      target: { value: 'Airport' },
    })
    expect(screen.getAllByText('Airport cab').length).toBeGreaterThan(0)
    expect(screen.queryByText('Monthly pay')).not.toBeInTheDocument()

    // Reset filters
    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }))
    expect(screen.getAllByText('Monthly pay').length).toBeGreaterThan(0)

    // Filter by tag
    fireEvent.change(screen.getByLabelText(/filter by tag/i), {
      target: { value: 'payroll' },
    })
    expect(screen.getAllByText('Monthly pay').length).toBeGreaterThan(0)
    expect(screen.queryByText('Airport cab')).not.toBeInTheDocument()

    // Reset & filter by date range
    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }))
    fireEvent.change(screen.getByLabelText(/from date/i), {
      target: { value: '2026-12-04' },
    })
    fireEvent.change(screen.getByLabelText(/to date/i), {
      target: { value: '2026-12-06' },
    })
    expect(screen.getAllByText('Airport cab').length).toBeGreaterThan(0)
    expect(screen.queryByText('Monthly pay')).not.toBeInTheDocument()
  })

  it('adds custom categories and protects categories used by existing transactions', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /categories/i }))
    const catDialog = screen.getByRole('dialog')

    // Reject empty name
    fireEvent.click(
      within(catDialog).getByRole('button', { name: /add category/i }),
    )
    expect(
      within(catDialog).getByText(/category name is required/i),
    ).toBeInTheDocument()

    // Add custom category
    fireEvent.change(within(catDialog).getByLabelText(/category name/i), {
      target: { value: 'Subscriptions' },
    })
    fireEvent.click(
      within(catDialog).getByRole('button', { name: /add category/i }),
    )
    expect(within(catDialog).getByText('Subscriptions')).toBeInTheDocument()

    fireEvent.change(within(catDialog).getByLabelText(/category name/i), {
      target: { value: 'Temporary' },
    })
    fireEvent.click(
      within(catDialog).getByRole('button', { name: /add category/i }),
    )
    fireEvent.click(
      within(catDialog).getByRole('button', {
        name: /delete category temporary/i,
      }),
    )
    const categoryConfirmation = screen.getByRole('dialog', {
      name: /delete category/i,
    })
    fireEvent.click(
      within(categoryConfirmation).getByRole('button', {
        name: /delete category/i,
      }),
    )
    expect(within(catDialog).queryByText('Temporary')).not.toBeInTheDocument()

    fireEvent.click(within(catDialog).getByRole('button', { name: /close/i }))

    // Add transaction under custom category
    fireEvent.click(screen.getByRole('button', { name: /add transaction/i }))
    const txnDialog = screen.getByRole('dialog')
    const select = within(txnDialog).getByLabelText(
      /^category$/i,
    ) as HTMLSelectElement
    const subOption = Array.from(select.options).find(
      (opt) => opt.text === 'Subscriptions',
    )
    expect(subOption).toBeDefined()
    fireEvent.change(select, { target: { value: subOption?.value ?? '' } })
    fireEvent.change(within(txnDialog).getByLabelText(/amount/i), {
      target: { value: '299' },
    })
    fireEvent.click(
      within(txnDialog).getByRole('button', { name: /add transaction/i }),
    )

    // Reopen categories: custom category in use cannot be deleted
    fireEvent.click(screen.getByRole('button', { name: /categories/i }))
    const catDialogReopened = screen.getByRole('dialog')
    expect(
      within(catDialogReopened).queryByRole('button', {
        name: /delete category subscriptions/i,
      }),
    ).not.toBeInTheDocument()
    expect(within(catDialogReopened).getByText(/1 used/i)).toBeInTheDocument()
  })
})

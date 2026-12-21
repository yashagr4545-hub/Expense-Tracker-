import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { cloneDefaultCategories } from '../constants/defaultCategories'
import {
  parseAndValidateBackup,
  serializeBackupData,
  STORAGE_KEY,
} from '../services/storage'
import type { StorageData } from '../types/finance'
import { getTodayISODate } from '../utils/formatters'

function makeSampleBackup(): StorageData {
  return {
    version: 1,
    categories: cloneDefaultCategories(),
    transactions: [
      {
        id: 'txn-backup-1',
        type: 'income',
        amount: 60000,
        categoryId: 'cat-salary',
        date: getTodayISODate(),
        note: 'Restored salary',
        tags: ['restored'],
        createdAt: '2026-12-01T08:00:00.000Z',
        updatedAt: '2026-12-01T08:00:00.000Z',
      },
      {
        id: 'txn-backup-2',
        type: 'expense',
        amount: 1800,
        categoryId: 'cat-food',
        date: getTodayISODate(),
        note: 'Restored groceries',
        tags: ['groceries'],
        createdAt: '2026-12-02T08:00:00.000Z',
        updatedAt: '2026-12-02T08:00:00.000Z',
      },
    ],
  }
}

describe('JSON Backup & Restore', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('serializes and validates backup JSON payloads safely', () => {
    const sample = makeSampleBackup()
    const json = serializeBackupData(sample)
    const parsed = parseAndValidateBackup(json)

    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.data.transactions).toHaveLength(2)
    }

    expect(parseAndValidateBackup('').ok).toBe(false)
    expect(parseAndValidateBackup('{broken-json').ok).toBe(false)
    expect(
      parseAndValidateBackup(JSON.stringify({ version: 2, transactions: [], categories: [] }))
        .ok,
    ).toBe(false)

    const orphanTxnBackup = makeSampleBackup()
    orphanTxnBackup.transactions[0]!.categoryId = 'cat-missing'
    const orphanResult = parseAndValidateBackup(JSON.stringify(orphanTxnBackup))
    expect(orphanResult.ok).toBe(false)
  })

  it('exports JSON backup and requires confirmation before restoring valid backup data', async () => {
    const createObjectUrlSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:mock-backup')
    const revokeObjectUrlSpy = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {})
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})

    try {
      render(<App />)

      // Open Backup modal and test Export
      fireEvent.click(screen.getByRole('button', { name: /backup and restore/i }))
      const dialog = screen.getByRole('dialog')
      fireEvent.click(
        within(dialog).getByRole('button', { name: /download json backup/i }),
      )

      expect(createObjectUrlSpy).toHaveBeenCalledTimes(1)
      expect(anchorClickSpy).toHaveBeenCalledTimes(1)
      expect(revokeObjectUrlSpy).toHaveBeenCalledTimes(1)
      expect(
        within(dialog).getByText(/exported 0 transactions/i),
      ).toBeInTheDocument()

      // Reject invalid backup file
      const fileInput = within(dialog).getByLabelText(
        /choose backup file/i,
      ) as HTMLInputElement
      const badFile = new File(['{bad json'], 'bad.json', {
        type: 'application/json',
      })
      fireEvent.change(fileInput, { target: { files: [badFile] } })

      await waitFor(() => {
        expect(within(dialog).getByRole('alert')).toHaveTextContent(
          /invalid json file/i,
        )
      })

      // Upload valid backup file -> shows confirmation step
      const validBackup = makeSampleBackup()
      const goodFile = new File(
        [JSON.stringify(validBackup)],
        'penny-track-backup.json',
        { type: 'application/json' },
      )
      fireEvent.change(fileInput, { target: { files: [goodFile] } })

      await waitFor(() => {
        expect(
          within(dialog).getByRole('region', { name: /confirm backup restore/i }),
        ).toBeInTheDocument()
      })

      // Cancel preserves empty state
      fireEvent.click(within(dialog).getByRole('button', { name: /cancel/i }))
      expect(
        within(dialog).queryByRole('region', {
          name: /confirm backup restore/i,
        }),
      ).not.toBeInTheDocument()

      // Re-upload and confirm replace
      fireEvent.change(fileInput, { target: { files: [goodFile] } })
      await waitFor(() => {
        expect(
          within(dialog).getByRole('button', { name: /continue to restore/i }),
        ).toBeInTheDocument()
      })
      fireEvent.click(
        within(dialog).getByRole('button', { name: /continue to restore/i }),
      )
      const restoreConfirmation = screen.getByRole('dialog', {
        name: /replace existing data/i,
      })
      expect(
        within(restoreConfirmation).getByText(/overwrite your current/i),
      ).toBeInTheDocument()
      fireEvent.click(
        within(restoreConfirmation).getByRole('button', {
          name: /replace existing data/i,
        }),
      )

      expect(
        within(dialog).getByText(/restored 2 transactions/i),
      ).toBeInTheDocument()

      // Close modal and verify Dashboard + LocalStorage updated immediately
      fireEvent.click(within(dialog).getByRole('button', { name: /close dialog/i }))
      expect(screen.getByText('Restored salary')).toBeInTheDocument()
      expect(screen.getByText('Restored groceries')).toBeInTheDocument()

      const stored = JSON.parse(
        window.localStorage.getItem(STORAGE_KEY) ?? '{}',
      )
      expect(stored.transactions).toHaveLength(2)
    } finally {
      createObjectUrlSpy.mockRestore()
      revokeObjectUrlSpy.mockRestore()
      anchorClickSpy.mockRestore()
    }
  })
})

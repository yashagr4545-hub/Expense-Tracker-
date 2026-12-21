import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Upload,
} from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { useFinance } from '../../hooks/useFinance'
import {
  parseAndValidateBackup,
  serializeBackupData,
  STORAGE_VERSION,
} from '../../services/storage'
import type { StorageData } from '../../types/finance'
import { getTodayISODate } from '../../utils/formatters'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { Modal } from '../common/Modal'

export interface DataBackupModalProps {
  isOpen: boolean
  onClose: () => void
}

interface PendingImport {
  fileName: string
  data: StorageData
}

function readFileAsText(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text()
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('Failed to read selected file'))
    reader.readAsText(file)
  })
}

export function DataBackupModal({ isOpen, onClose }: DataBackupModalProps) {
  const { transactions, categories, importBackupData } = useFinance()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [pendingImport, setPendingImport] = useState<PendingImport | null>(
    null,
  )
  const [isRestoreConfirmationOpen, setIsRestoreConfirmationOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const resetModalState = () => {
    setPendingImport(null)
    setIsRestoreConfirmationOpen(false)
    setErrorMessage(null)
    setStatusMessage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleClose = () => {
    resetModalState()
    onClose()
  }

  const handleExport = () => {
    setErrorMessage(null)
    try {
      const json = serializeBackupData({
        version: STORAGE_VERSION,
        transactions,
        categories,
      })
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `penny-track-backup-${getTodayISODate()}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      setStatusMessage(
        `Exported ${transactions.length} ${
          transactions.length === 1 ? 'transaction' : 'transactions'
        } and ${categories.length} categories.`,
      )
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to export backup.',
      )
    }
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null)
    setStatusMessage(null)
    setPendingImport(null)
    setIsRestoreConfirmationOpen(false)

    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    try {
      const rawText = await readFileAsText(file)
      const parsed = parseAndValidateBackup(rawText)
      if (!parsed.ok) {
        setErrorMessage(parsed.error)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
        return
      }
      setPendingImport({
        fileName: file.name,
        data: parsed.data,
      })
    } catch {
      setErrorMessage('Could not read the selected file.')
    }
  }

  const handleConfirmImport = () => {
    if (!pendingImport) {
      return
    }
    const result = importBackupData(pendingImport.data)
    if (!result.ok) {
      setErrorMessage(result.error)
      return
    }
    const importedCount = pendingImport.data.transactions.length
    const importedCategories = pendingImport.data.categories.length
    setPendingImport(null)
    setIsRestoreConfirmationOpen(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setStatusMessage(
      `Restored ${importedCount} ${
        importedCount === 1 ? 'transaction' : 'transactions'
      } and ${importedCategories} categories from backup.`,
    )
  }

  const handleCancelImport = () => {
    setPendingImport(null)
    setIsRestoreConfirmationOpen(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <>
    <Modal
      isOpen={isOpen}
      title="Backup & Restore Data"
      description="Export your LocalStorage records to JSON or restore from a saved backup file."
      onClose={handleClose}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-5">
        {errorMessage ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {errorMessage}
          </div>
        ) : null}

        {statusMessage ? (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{statusMessage}</span>
          </div>
        ) : null}

        <section className="rounded-card border border-slate-200 bg-warm-ivory p-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Export JSON Backup
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Currently storing {transactions.length}{' '}
            {transactions.length === 1 ? 'transaction' : 'transactions'} and{' '}
            {categories.length} categories in your browser.
          </p>
          <button
            type="button"
            onClick={handleExport}
            className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-control bg-forest-green px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-green"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download JSON Backup</span>
          </button>
        </section>

        <section className="rounded-card border border-slate-200 bg-white p-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Import JSON Backup
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Select a valid Penny Track `.json` backup file. Existing data will
            only be replaced after you confirm.
          </p>

          <div className="mt-3">
            <label
              htmlFor="backup-file-input"
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-control border border-slate-200 bg-warm-ivory px-3.5 py-2 text-xs font-semibold text-forest-green transition hover:bg-sage focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-forest-green"
            >
              <Upload className="h-3.5 w-3.5 text-slate-500" />
              <span>Choose Backup File (.json)</span>
            </label>
            <input
              ref={fileInputRef}
              id="backup-file-input"
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="sr-only"
            />
          </div>

          {pendingImport ? (
            <div
              role="region"
              aria-label="Confirm backup restore"
              className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-3.5"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div className="min-w-0 text-xs text-rose-900">
                  <p className="break-all font-semibold">
                    Confirm Restore: {pendingImport.fileName}
                  </p>
                  <p className="mt-1 leading-relaxed">
                    This backup contains{' '}
                    <strong>{pendingImport.data.transactions.length}</strong>{' '}
                    {pendingImport.data.transactions.length === 1
                      ? 'transaction'
                      : 'transactions'}{' '}
                    and <strong>{pendingImport.data.categories.length}</strong>{' '}
                    categories. Replacing existing data will overwrite your
                    current {transactions.length}{' '}
                    {transactions.length === 1
                      ? 'transaction'
                      : 'transactions'}
                    .
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCancelImport}
                  className="min-h-11 rounded-control border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-warm-ivory"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setIsRestoreConfirmationOpen(true)}
                  className="min-h-11 rounded-control bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                >
                  Continue to Restore
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </Modal>
    <ConfirmDialog
      isOpen={isRestoreConfirmationOpen && Boolean(pendingImport)}
      title="Replace existing data?"
      message={pendingImport ? `${pendingImport.fileName} contains ${pendingImport.data.transactions.length} ${pendingImport.data.transactions.length === 1 ? 'transaction' : 'transactions'} and ${pendingImport.data.categories.length} categories. Replacing will overwrite your current ${transactions.length} ${transactions.length === 1 ? 'transaction' : 'transactions'}.` : ''}
      confirmLabel="Replace Existing Data"
      onConfirm={handleConfirmImport}
      onCancel={() => setIsRestoreConfirmationOpen(false)}
    />
    </>
  )
}

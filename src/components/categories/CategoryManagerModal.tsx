import { Lock, Plus, Tag, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useFinance } from '../../hooks/useFinance'
import type { TransactionType } from '../../types/finance'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { Modal } from '../common/Modal'

export interface CategoryManagerModalProps {
  isOpen: boolean
  onClose: () => void
}

const COLOR_SWATCHES = [
  '#f97316',
  '#0ea5e9',
  '#ef4444',
  '#a855f7',
  '#10b981',
  '#14b8a6',
  '#6366f1',
  '#ec4899',
] as const

export function CategoryManagerModal({
  isOpen,
  onClose,
}: CategoryManagerModalProps) {
  const { categories, transactions, addCategory, deleteCategory } = useFinance()

  const [name, setName] = useState('')
  const [type, setType] = useState<TransactionType>('expense')
  const [color, setColor] = useState<string>(COLOR_SWATCHES[0])
  const [formError, setFormError] = useState<string | null>(null)
  const [listError, setListError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null)

  const usageCountByCategory = new Map<string, number>()
  for (const txn of transactions) {
    usageCountByCategory.set(
      txn.categoryId,
      (usageCountByCategory.get(txn.categoryId) ?? 0) + 1,
    )
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)
    setListError(null)
    setStatusMessage(null)

    const result = addCategory({ name, type, color })
    if (!result.ok) {
      setFormError(result.error)
      return
    }

    setName('')
    setStatusMessage(`Category ${result.data.name} created.`)
  }

  const handleConfirmDelete = () => {
    if (!pendingDelete) return
    setListError(null)
    const result = deleteCategory(pendingDelete.id)
    if (!result.ok) {
      setListError(result.error)
    } else {
      setStatusMessage(`Category ${pendingDelete.name} deleted.`)
    }
    setPendingDelete(null)
  }

  const renderCategoryGroup = (
    groupTitle: string,
    groupType: TransactionType,
  ) => {
    const groupCategories = categories.filter((cat) => cat.type === groupType)
    return (
      <div>
        <h3 className="mb-2 text-sm font-semibold text-charcoal">
          {groupTitle} ({groupCategories.length})
        </h3>
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
          {groupCategories.map((cat) => {
            const usageCount = usageCountByCategory.get(cat.id) ?? 0
            const protectedReason = cat.isDefault
              ? 'Default'
              : usageCount > 0
                ? `${usageCount} used`
                : null

            return (
              <li
                key={cat.id}
                className="flex min-w-0 items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-warm-ivory/70"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                    style={{ backgroundColor: cat.color }}
                    aria-hidden="true"
                  >
                    <Tag className="h-4 w-4" />
                  </span>
                  <span className="break-words text-sm font-semibold text-charcoal">
                    {cat.name}
                  </span>
                </div>

                {protectedReason ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                    <Lock className="h-3 w-3" />
                    {protectedReason}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPendingDelete({ id: cat.id, name: cat.name })}
                    aria-label={`Delete category ${cat.name}`}
                    className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 lg:min-h-0 lg:min-w-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  return (
    <>
    <Modal
      isOpen={isOpen}
      title="Manage Categories"
      description="Create custom categories. Default categories and categories in use are protected."
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-card border border-slate-200 bg-warm-ivory p-4 sm:p-5"
      >
        <h3 className="text-sm font-semibold text-charcoal">
          Add Custom Category
        </h3>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="cat-name"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Category Name
            </label>
            <input
              id="cat-name"
              type="text"
              maxLength={40}
              placeholder="e.g., Subscriptions"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setFormError(null)
              }}
              className="min-h-11 w-full min-w-0 rounded-control border border-slate-200 bg-white px-3 py-2 text-sm text-charcoal outline-none focus:border-forest-green focus:ring-2 focus:ring-emerald-100 lg:min-h-0"
            />
          </div>

          <div>
            <label
              htmlFor="cat-type"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Type
            </label>
            <select
              id="cat-type"
              value={type}
              onChange={(event) =>
                setType(event.target.value as TransactionType)
              }
              className="min-h-11 w-full min-w-0 rounded-control border border-slate-200 bg-white px-3 py-2 text-sm text-charcoal outline-none focus:border-forest-green focus:ring-2 focus:ring-emerald-100 lg:min-h-0"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-slate-600">
              Color:
            </span>
            {COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                onClick={() => setColor(swatch)}
                aria-label={`Select color ${swatch}`}
                aria-pressed={color === swatch}
                className={`h-8 w-8 rounded-full transition lg:h-6 lg:w-6 ${
                  color === swatch
                    ? 'ring-2 ring-forest-green ring-offset-2'
                    : 'hover:scale-110'
                }`}
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>

          <button
            type="submit"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-control bg-forest-green px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 lg:min-h-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Category</span>
          </button>
        </div>

        {formError ? (
          <p role="alert" className="mt-2 text-xs text-rose-600">
            {formError}
          </p>
        ) : null}
      </form>

      {listError ? (
        <div
          role="alert"
          className="mt-4 rounded-control border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
        >
          {listError}
        </div>
      ) : null}

      {statusMessage ? (
        <p role="status" className="mt-3 rounded-control border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
          {statusMessage}
        </p>
      ) : null}

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {renderCategoryGroup('Expense Categories', 'expense')}
        {renderCategoryGroup('Income Categories', 'income')}
      </div>
    </Modal>
    <ConfirmDialog
      isOpen={Boolean(pendingDelete)}
      title="Delete category?"
      message={pendingDelete ? `Delete ${pendingDelete.name}? This category has no transactions and can’t be restored after deletion.` : ''}
      confirmLabel="Delete Category"
      onConfirm={handleConfirmDelete}
      onCancel={() => setPendingDelete(null)}
    />
    </>
  )
}

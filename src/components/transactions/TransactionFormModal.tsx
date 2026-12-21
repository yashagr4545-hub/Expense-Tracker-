import { Plus, X } from 'lucide-react'
import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { useFinance } from '../../hooks/useFinance'
import type { Transaction, TransactionType } from '../../types/finance'
import { getTodayISODate } from '../../utils/formatters'
import {
  normalizeTags,
  validateTransactionInput,
} from '../../validation/financeSchemas'
import { Modal } from '../common/Modal'

export interface TransactionFormModalProps {
  isOpen: boolean
  editingTransaction: Transaction | null
  initialType: TransactionType
  initialCategoryId: string | null
  onSaveSuccess: (transaction: Transaction, action: 'added' | 'updated') => void
  onClose: () => void
}

interface TransactionFormBodyProps {
  editingTransaction: Transaction | null
  initialType: TransactionType
  initialCategoryId: string | null
  onSaveSuccess: (transaction: Transaction, action: 'added' | 'updated') => void
  onClose: () => void
}

function TransactionFormBody({
  editingTransaction,
  initialType,
  initialCategoryId,
  onSaveSuccess,
  onClose,
}: TransactionFormBodyProps) {
  const { categories, addTransaction, updateTransaction } = useFinance()

  const effectiveType = editingTransaction?.type ?? initialType
  const resolvedCategoryId =
    editingTransaction?.categoryId ??
    categories.find((cat) => cat.id === initialCategoryId && cat.type === effectiveType)?.id ??
    categories.find((cat) => cat.type === effectiveType)?.id ??
    ''

  const [type, setType] = useState<TransactionType>(effectiveType)
  const [amountInput, setAmountInput] = useState<string>(
    editingTransaction ? String(editingTransaction.amount) : '',
  )
  const [categoryId, setCategoryId] = useState<string>(resolvedCategoryId)
  const [date, setDate] = useState<string>(
    editingTransaction?.date ?? getTodayISODate(),
  )
  const [note, setNote] = useState<string>(editingTransaction?.note ?? '')
  const [tags, setTags] = useState<string[]>(editingTransaction?.tags ?? [])
  const [tagDraft, setTagDraft] = useState<string>('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const categoriesForType = categories.filter((cat) => cat.type === type)

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType)
    const stillValid = categories.some(
      (cat) => cat.id === categoryId && cat.type === nextType,
    )
    if (!stillValid) {
      const firstMatch = categories.find((cat) => cat.type === nextType)
      setCategoryId(firstMatch?.id ?? '')
    }
    setErrors((prev) => {
      const copy = { ...prev }
      delete copy.categoryId
      return copy
    })
  }

  const commitDraftTags = (rawValue: string): string[] => {
    const parts = rawValue
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
    if (parts.length === 0) {
      return tags
    }
    return normalizeTags([...tags, ...parts]).slice(0, 10)
  }

  const handleAddTag = () => {
    const nextTags = commitDraftTags(tagDraft)
    setTags(nextTags)
    setTagDraft('')
  }

  const handleTagKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      handleAddTag()
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((tag) => tag !== tagToRemove))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedAmount = amountInput.trim()
    const parsedAmount = trimmedAmount === '' ? Number.NaN : Number(trimmedAmount)
    const finalTags = commitDraftTags(tagDraft)

    const payload = {
      type,
      amount: parsedAmount,
      categoryId,
      date,
      note,
      tags: finalTags,
    }

    const validation = validateTransactionInput(payload)
    if (!validation.success) {
      setErrors(validation.errors)
      return
    }

    const actionResult = editingTransaction
      ? updateTransaction(editingTransaction.id, validation.data)
      : addTransaction(validation.data)

    if (!actionResult.ok) {
      setErrors(actionResult.fieldErrors ?? { form: actionResult.error })
      return
    }

    onSaveSuccess(actionResult.data, editingTransaction ? 'updated' : 'added')
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="min-w-0 space-y-5">
      {errors.form ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {errors.form}
        </div>
      ) : null}

      <div>
        <span className="mb-2 block text-sm font-semibold text-stone-700">
          Transaction Type
        </span>
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-sage/70 p-1.5">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            aria-pressed={type === 'expense'}
            className={`min-h-11 rounded-xl py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-rose-300 ${
              type === 'expense'
              ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            aria-pressed={type === 'income'}
            className={`min-h-11 rounded-xl py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-emerald-300 ${
              type === 'income'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Income
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="txn-amount"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Amount (₹)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-lg font-semibold text-slate-500">
              ₹
            </span>
            <input
              id="txn-amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amountInput}
              onChange={(event) => {
                setAmountInput(event.target.value)
                setErrors((prev) => {
                  const copy = { ...prev }
                  delete copy.amount
                  return copy
                })
              }}
              aria-invalid={Boolean(errors.amount)}
              className={`min-h-16 w-full min-w-0 rounded-2xl border bg-warm-ivory py-2 pr-4 pl-10 font-display text-2xl font-bold tabular-nums text-charcoal outline-none transition focus:ring-2 sm:text-3xl ${
                errors.amount
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                  : 'border-[#ded6c6] focus:border-emerald-700 focus:ring-emerald-100'
              }`}
            />
          </div>
          {errors.amount ? (
            <p className="mt-1 text-xs text-rose-600">{errors.amount}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="txn-date"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Date
          </label>
          <input
            id="txn-date"
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value)
              setErrors((prev) => {
                const copy = { ...prev }
                delete copy.date
                return copy
              })
            }}
            aria-invalid={Boolean(errors.date)}
            className={`min-h-12 w-full min-w-0 rounded-control border bg-warm-ivory px-3 py-2 text-base text-charcoal outline-none transition focus:ring-2 sm:text-sm ${
              errors.date
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                : 'border-[#ded6c6] focus:border-emerald-700 focus:ring-emerald-100'
            }`}
          />
          {errors.date ? (
            <p className="mt-1 text-xs text-rose-600">{errors.date}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label
          htmlFor="txn-category"
          className="mb-2 block text-sm font-medium text-stone-700"
        >
          Category
        </label>
        <select
          id="txn-category"
          value={categoryId}
          onChange={(event) => {
            setCategoryId(event.target.value)
            setErrors((prev) => {
              const copy = { ...prev }
              delete copy.categoryId
              return copy
            })
          }}
          aria-invalid={Boolean(errors.categoryId)}
          className={`min-h-12 w-full min-w-0 rounded-control border bg-warm-ivory px-3 py-2 text-base text-charcoal outline-none transition focus:ring-2 sm:text-sm ${
            errors.categoryId
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
              : 'border-[#ded6c6] focus:border-emerald-700 focus:ring-emerald-100'
          }`}
        >
          {categoriesForType.length === 0 ? (
            <option value="">No categories available</option>
          ) : (
            categoriesForType.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))
          )}
        </select>
        {errors.categoryId ? (
          <p className="mt-1 text-xs text-rose-600">{errors.categoryId}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="txn-note"
          className="mb-2 block text-sm font-medium text-stone-700"
        >
          Note <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <input
          id="txn-note"
          type="text"
          maxLength={200}
          placeholder="e.g., Grocery run at BigBasket"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="min-h-12 w-full min-w-0 rounded-control border border-slate-200 bg-warm-ivory px-3 py-2 text-base text-charcoal outline-none transition focus:border-forest-green focus:ring-2 focus:ring-emerald-100 sm:text-sm"
        />
        {errors.note ? (
          <p className="mt-1 text-xs text-rose-600">{errors.note}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="txn-tags"
          className="mb-2 block text-sm font-medium text-stone-700"
        >
          Tags <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="txn-tags"
            type="text"
            maxLength={30}
            placeholder="Add tag and press Enter (e.g., office)"
            value={tagDraft}
            onChange={(event) => setTagDraft(event.target.value)}
            onKeyDown={handleTagKeyDown}
            className="min-h-12 w-full min-w-0 rounded-control border border-slate-200 bg-warm-ivory px-3 py-2 text-base text-charcoal outline-none transition focus:border-forest-green focus:ring-2 focus:ring-emerald-100 sm:text-sm"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-control border border-slate-200 bg-sage/60 px-4 py-2 text-sm font-semibold text-forest-green transition hover:bg-sage"
          >
            <Plus className="h-4 w-4" />
          <span>Add</span>
          </button>
        </div>

        {tags.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-sage px-3 py-1.5 text-xs font-medium text-charcoal"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  aria-label={`Remove tag ${tag}`}
                  className="rounded-full p-1 text-stone-500 hover:bg-[#e8e1d3] hover:text-stone-800"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        ) : null}
        {errors.tags ? (
          <p className="mt-1 text-xs text-rose-600">{errors.tags}</p>
        ) : null}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-control border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-warm-ivory sm:w-auto"
        >
          Cancel
        </button>
        <button
          type="submit"
          className={`min-h-11 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-xs transition focus:outline-none focus:ring-2 focus:ring-offset-2 sm:w-auto ${
            type === 'expense'
              ? 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500'
              : 'bg-forest-green hover:bg-emerald-700 focus:ring-emerald-600'
          }`}
        >
          {editingTransaction ? 'Save Changes' : 'Add Transaction'}
        </button>
      </div>
    </form>
  )
}

export function TransactionFormModal({
  isOpen,
  editingTransaction,
  initialType,
  initialCategoryId,
  onSaveSuccess,
  onClose,
}: TransactionFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      title={editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
      description="Record an expense or income entry in Indian Rupees (₹)."
      onClose={onClose}
    >
      {isOpen ? (
        <TransactionFormBody
          key={editingTransaction?.id ?? `${initialType}-${initialCategoryId ?? 'default'}`}
          editingTransaction={editingTransaction}
          initialType={initialType}
          initialCategoryId={initialCategoryId}
          onSaveSuccess={onSaveSuccess}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  )
}

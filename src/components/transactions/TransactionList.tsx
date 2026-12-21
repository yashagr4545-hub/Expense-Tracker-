import {
  Briefcase,
  Bus,
  Film,
  HeartPulse,
  Laptop,
  Pencil,
  Plus,
  Receipt,
  ReceiptText,
  ShoppingBag,
  Tag,
  Trash2,
  TrendingUp,
  Utensils,
  Wallet,
} from 'lucide-react'
import type { Category, Transaction } from '../../types/finance'
import { formatDisplayDate, formatINR } from '../../utils/formatters'

function getCategoryIcon(categoryName: string, type: Transaction['type']) {
  const name = categoryName.toLowerCase()
  if (type === 'income') {
    if (name.includes('salary') || name.includes('job')) return Briefcase
    if (name.includes('freelance')) return Laptop
    if (name.includes('invest')) return TrendingUp
    return Wallet
  }
  if (name.includes('food') || name.includes('meal') || name.includes('dining')) return Utensils
  if (name.includes('travel') || name.includes('transport') || name.includes('commute')) return Bus
  if (name.includes('bill') || name.includes('recharge') || name.includes('utility')) return Receipt
  if (name.includes('shop')) return ShoppingBag
  if (name.includes('health') || name.includes('medical')) return HeartPulse
  if (name.includes('entertainment') || name.includes('movie')) return Film
  return Tag
}

export interface TransactionListProps {
  transactions: readonly Transaction[]
  totalCount: number
  categories: readonly Category[]
  isFiltered: boolean
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
  onSelectTag: (tag: string) => void
  onClearFilters: () => void
  onOpenAddTransaction: () => void
}

export function TransactionList({
  transactions,
  totalCount,
  categories,
  isFiltered,
  onEdit,
  onDelete,
  onSelectTag,
  onClearFilters,
  onOpenAddTransaction,
}: TransactionListProps) {
  const categoryById = new Map(categories.map((cat) => [cat.id, cat]))

  if (totalCount === 0) {
    return (
      <section className="rounded-card border border-dashed border-slate-300 bg-white px-5 py-12 text-center shadow-card sm:px-6 sm:py-14">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sage text-forest-green">
          <ReceiptText className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-charcoal">
          No transactions recorded yet
        </h3>
        <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-slate-600">
          Start tracking your personal expenses and income in Indian Rupees (₹).
          Everything is saved automatically in your browser.
        </p>
        <button
          type="button"
          onClick={onOpenAddTransaction}
          className="mt-5 inline-flex min-h-11 items-center gap-1.5 rounded-control bg-forest-green px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-green"
        >
          <Plus className="h-4 w-4" />
          <span>Add Your First Transaction</span>
        </button>
      </section>
    )
  }

  if (transactions.length === 0 && isFiltered) {
    return (
      <section className="rounded-card border border-slate-200 bg-white px-5 py-10 text-center shadow-card sm:px-6 sm:py-12">
        <h3 className="text-lg font-semibold text-charcoal">
          No matching transactions
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          Try adjusting your search query, category, tag, or date range.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 min-h-11 rounded-control border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-forest-green transition hover:bg-warm-ivory"
        >
          Clear Filters
        </button>
      </section>
    )
  }

  return (
    <section
      aria-label="Transactions list"
      className="min-w-0 overflow-hidden rounded-card border border-slate-200 bg-white shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-warm-ivory px-4 py-3.5 sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-charcoal sm:text-lg">Transactions</h2>
          <p className="mt-0.5 text-xs text-slate-500">Your income and expenses, newest first</p>
        </div>
        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
          Showing {transactions.length} of {totalCount}
        </span>
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-warm-ivory text-xs font-semibold text-slate-600">
              <th className="px-6 py-3">Date</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Note &amp; Tags</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.map((txn) => {
              const category = categoryById.get(txn.categoryId)
              const categoryName = category?.name ?? 'Uncategorized'
              const isIncome = txn.type === 'income'
              const CategoryIcon = getCategoryIcon(categoryName, txn.type)

              return (
                <tr
                  key={txn.id}
                  className="transition-colors hover:bg-warm-ivory"
                >
                  <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                    {formatDisplayDate(txn.date)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className="inline-flex items-center gap-2.5 font-medium text-slate-800">
                      <span
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isIncome ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
                        aria-hidden="true"
                      ><CategoryIcon className="h-4 w-4" /></span>
                      {categoryName}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="max-w-sm break-words text-slate-800">
                      {txn.note || (
                        <span className="text-slate-400 italic">No note</span>
                      )}
                    </div>
                    {txn.tags.length > 0 ? (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {txn.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag(tag)}
                            className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200"
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isIncome
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {isIncome ? 'Income' : 'Expense'}
                    </span>
                  </td>
                  <td
                    className={`whitespace-nowrap px-4 py-3.5 text-right font-semibold ${
                      isIncome ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatINR(txn.amount)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(txn)}
                        aria-label={`Edit ${categoryName} transaction`}
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(txn)}
                        aria-label={`Delete ${categoryName} transaction`}
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile card layout */}
      <ul className="divide-y divide-slate-100 lg:hidden">
        {transactions.map((txn) => {
          const category = categoryById.get(txn.categoryId)
          const categoryName = category?.name ?? 'Uncategorized'
          const isIncome = txn.type === 'income'
          const CategoryIcon = getCategoryIcon(categoryName, txn.type)

          return (
            <li key={txn.id} className="min-w-0 p-3.5 transition-colors hover:bg-warm-ivory sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isIncome ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
                    aria-hidden="true"
                  >
                    <CategoryIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="max-w-full break-words text-sm font-semibold text-charcoal">
                        {categoryName}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          isIncome
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {isIncome ? 'Income' : 'Expense'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDisplayDate(txn.date)}
                    </p>
                  </div>
                </div>

                <p
                  className={`max-w-[42%] shrink-0 break-all pt-1 text-right text-[clamp(0.75rem,3.6vw,0.95rem)] font-bold tabular-nums ${
                    isIncome ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatINR(txn.amount)}
                </p>
              </div>

              {txn.note ? (
                <p className="mt-3 pl-[3.25rem] break-words text-sm leading-relaxed text-slate-700 sm:text-[15px]">{txn.note}</p>
              ) : null}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pl-[3.25rem]">
                <div className="flex flex-wrap gap-1">
                  {txn.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onSelectTag(tag)}
                      className="min-h-8 rounded-full bg-sage px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-200"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>

                <div className="ml-auto flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(txn)}
                    aria-label={`Edit ${categoryName} transaction`}
                    className="min-h-11 rounded-control border border-slate-200 px-3 py-2 text-xs font-semibold text-forest-green transition hover:bg-sage"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(txn)}
                    aria-label={`Delete ${categoryName} transaction`}
                    className="min-h-11 rounded-control border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

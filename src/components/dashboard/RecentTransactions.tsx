import { ArrowRight, ReceiptText } from 'lucide-react'
import type { Category, Transaction } from '../../types/finance'
import { formatDisplayDate, formatINR } from '../../utils/formatters'

export interface RecentTransactionsProps {
  transactions: readonly Transaction[]
  categories: readonly Category[]
  onViewAll: () => void
}

export function RecentTransactions({
  transactions,
  categories,
  onViewAll,
}: RecentTransactionsProps) {
  const categoryById = new Map(categories.map((cat) => [cat.id, cat]))
  const recent = transactions.slice(0, 5)

  return (
    <section
      aria-label="Recent transactions"
      className="overflow-hidden rounded-card bg-white shadow-card"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <div>
          <h3 className="text-lg font-bold text-charcoal sm:text-xl">
            Recent Transactions
          </h3>
          <p className="text-xs text-slate-500">
            Latest recorded income and expense entries
          </p>
        </div>

        {transactions.length > 0 ? (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-control px-3 text-xs font-bold text-forest-green transition hover:bg-sage/60"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {recent.length === 0 ? (
        <div className="m-4 flex min-h-52 flex-col items-center justify-center rounded-2xl bg-[#fbfaf6] px-5 py-9 text-center sm:m-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <ReceiptText className="h-5 w-5" />
          </div>
          <p className="mt-3 text-base font-semibold text-slate-800">
            No transactions yet
          </p>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-slate-500">
            Your latest income and expenses will appear here. Use Add Transaction above to record your first entry.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {recent.map((txn) => {
            const category = categoryById.get(txn.categoryId)
            const categoryName = category?.name ?? 'Uncategorized'
            const categoryColor = category?.color ?? '#64748b'
            const isIncome = txn.type === 'income'

            return (
              <li
                key={txn.id}
                className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-warm-ivory/70 sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: categoryColor }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {txn.note || categoryName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {categoryName} · {formatDisplayDate(txn.date)}
                    </p>
                  </div>
                </div>
                <span
                    className={`shrink-0 font-serif text-base font-semibold tabular-nums ${
                    isIncome ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatINR(txn.amount)}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

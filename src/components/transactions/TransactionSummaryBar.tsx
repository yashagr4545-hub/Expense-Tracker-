import { ArrowDownRight, ArrowUpRight, Wallet } from 'lucide-react'
import { formatINR } from '../../utils/formatters'
import type { TransactionTotals } from '../../utils/transactions'

export interface TransactionSummaryBarProps {
  totals: TransactionTotals
  transactionCount: number
  isFiltered: boolean
}

export function TransactionSummaryBar({
  totals,
  transactionCount,
  isFiltered,
}: TransactionSummaryBarProps) {
  const balancePositive = totals.balance >= 0

  return (
    <section
      aria-label="Transaction totals"
      className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3"
    >
      <div className="rounded-card border border-slate-200 bg-white p-4 shadow-card sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 sm:text-sm">
            {isFiltered ? 'Filtered Income' : 'Total Income'}
          </span>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sage text-forest-green">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 break-all font-display text-2xl font-bold tracking-tight tabular-nums text-forest-green sm:text-3xl">
          {formatINR(totals.totalIncome)}
        </p>
      </div>

      <div className="rounded-card border border-slate-200 bg-white p-4 shadow-card sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 sm:text-sm">
            {isFiltered ? 'Filtered Expenses' : 'Total Expenses'}
          </span>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <ArrowDownRight className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 break-all font-display text-2xl font-bold tracking-tight tabular-nums text-rose-600 sm:text-3xl">
          {formatINR(totals.totalExpenses)}
        </p>
      </div>

      <div className="rounded-card border border-slate-200 bg-white p-4 shadow-card sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 sm:text-sm">
            {isFiltered ? 'Filtered Net' : 'Net Balance'}
          </span>
          <span
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
              balancePositive
                ? 'bg-sage text-forest-green'
                : 'bg-rose-50 text-rose-600'
            }`}
          >
            <Wallet className="h-4 w-4" />
          </span>
        </div>
        <p
          className={`mt-2 break-all font-display text-2xl font-bold tracking-tight tabular-nums sm:text-3xl ${
            balancePositive ? 'text-forest-green' : 'text-rose-600'
          }`}
        >
          {formatINR(totals.balance)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {transactionCount}{' '}
          {transactionCount === 1 ? 'transaction' : 'transactions'}
        </p>
      </div>
    </section>
  )
}

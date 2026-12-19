import { ArrowDownRight, ArrowUpRight, Wallet } from 'lucide-react'
import { formatYearMonthLabel, type MonthlySummary } from '../../utils/analytics'
import { formatINR } from '../../utils/formatters'

export interface SummaryCardsProps {
  summary: MonthlySummary
  overallBalance: number
}

export function SummaryCards({ summary, overallBalance }: SummaryCardsProps) {
  const monthLabel = formatYearMonthLabel(summary.yearMonth, 'short')
  const balancePositive = summary.monthlyBalance >= 0

  return (
    <section
      aria-label="Financial summary cards"
      className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 sm:text-sm">
            Total Income
          </span>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 font-serif text-2xl font-bold tracking-tight tabular-nums text-emerald-700 sm:text-3xl">
          {formatINR(summary.totalIncome)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Income recorded in {monthLabel}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 sm:text-sm">
            Total Expenses
          </span>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <ArrowDownRight className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-3 font-serif text-2xl font-bold tracking-tight tabular-nums text-rose-600 sm:text-3xl">
          {formatINR(summary.totalExpenses)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Spending recorded in {monthLabel}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 sm:text-sm">
            Monthly Balance
          </span>
          <span
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${
              balancePositive
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-rose-50 text-rose-600'
            }`}
          >
            <Wallet className="h-4 w-4" />
          </span>
        </div>
        <p
          className={`mt-3 font-serif text-2xl font-bold tracking-tight tabular-nums sm:text-3xl ${
            balancePositive ? 'text-emerald-700' : 'text-rose-600'
          }`}
        >
          {formatINR(summary.monthlyBalance)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {summary.transactionCount}{' '}
          {summary.transactionCount === 1 ? 'entry' : 'entries'} in {monthLabel}{' '}
          · Overall: {formatINR(overallBalance)}
        </p>
      </div>
    </section>
  )
}

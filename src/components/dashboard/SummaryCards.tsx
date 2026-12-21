import { ArrowDownRight, ArrowUpRight, Wallet } from 'lucide-react'
import { formatYearMonthLabel, type MonthlySummary } from '../../utils/analytics'
import { formatINR } from '../../utils/formatters'

export interface SummaryCardsProps {
  summary: MonthlySummary
  overallBalance: number
}
export function SummaryCards({ summary, overallBalance }: SummaryCardsProps) {
  const monthLabel = formatYearMonthLabel(summary.yearMonth, 'short')
  const balancePositive = overallBalance >= 0

  return (
    <section
      aria-label="Financial summary cards"
      className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(19rem,.85fr)]"
    >
      <article className="relative isolate flex min-h-52 flex-col justify-between overflow-hidden rounded-card bg-forest-green p-5 text-white shadow-card sm:p-7">
        <div aria-hidden="true" className="absolute -right-10 -bottom-16 -z-10 h-52 w-52 rounded-full bg-lime/10" />
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-white/75">Total balance</p>
            <p className="mt-1 text-xs text-white/60">Across all recorded transactions</p>
          </div>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-lime text-forest-green">
            <Wallet className="h-5 w-5" />
          </span>
        </div>
        <div className="mt-7">
          <p className={`break-words font-display text-4xl font-bold leading-none tracking-tight tabular-nums sm:text-5xl ${balancePositive ? 'text-white' : 'text-soft-coral'}`}>
            {formatINR(overallBalance)}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="font-medium text-lime">{monthLabel}</span>
            <span className="text-white/60">·</span>
            <span className="text-white/75">Net {formatINR(summary.monthlyBalance)} this month</span>
          </div>
        </div>
      </article>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <article className="flex items-center justify-between gap-4 rounded-card bg-white p-5 shadow-card sm:p-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-500">Income</p>
            <p className="mt-2 break-words font-display text-2xl font-bold leading-tight tracking-tight tabular-nums text-forest-green sm:text-3xl">
              {formatINR(summary.totalIncome)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Received in {monthLabel}</p>
          </div>
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sage text-forest-green">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </article>

        <article className="flex items-center justify-between gap-4 rounded-card bg-white p-5 shadow-card sm:p-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-500">Expenses</p>
            <p className="mt-2 break-words font-display text-2xl font-bold leading-tight tracking-tight tabular-nums text-rose-600 sm:text-3xl">
              {formatINR(summary.totalExpenses)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Spent in {monthLabel}</p>
          </div>
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ArrowDownRight className="h-5 w-5" />
          </span>
        </article>
      </div>
    </section>
  )
}

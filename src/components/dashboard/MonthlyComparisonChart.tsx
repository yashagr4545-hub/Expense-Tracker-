import { BarChart3, Plus } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MonthlyTrendPoint } from '../../utils/analytics'
import { formatCompactINR, formatINR } from '../../utils/formatters'

export interface MonthlyComparisonChartProps {
  series: readonly MonthlyTrendPoint[]
  hasAnyTransactions: boolean
  onOpenAddTransaction: () => void
}

interface BarTooltipPayloadItem {
  payload?: MonthlyTrendPoint
}

interface BarTooltipProps {
  active?: boolean
  payload?: BarTooltipPayloadItem[]
}

function MonthlyTrendTooltip({ active, payload }: BarTooltipProps) {
  const point = payload?.[0]?.payload
  if (!active || !point) {
    return null
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs shadow-lg">
      <p className="font-semibold text-slate-900">{point.label}</p>
      <div className="mt-1.5 space-y-1">
        <p className="flex items-center justify-between gap-4 text-emerald-600">
          <span>Income:</span>
          <span className="font-semibold">{formatINR(point.income)}</span>
        </p>
        <p className="flex items-center justify-between gap-4 text-rose-600">
          <span>Expenses:</span>
          <span className="font-semibold">{formatINR(point.expense)}</span>
        </p>
        <p className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1 text-slate-700">
          <span>Net:</span>
          <span className="font-semibold">{formatINR(point.balance)}</span>
        </p>
      </div>
    </div>
  )
}

export function MonthlyComparisonChart({
  series,
  hasAnyTransactions,
  onOpenAddTransaction,
}: MonthlyComparisonChartProps) {
  const hasVisibleSeriesData =
    hasAnyTransactions &&
    series.some((point) => point.income > 0 || point.expense > 0)

  return (
    <section
      aria-label="Monthly income versus expense chart"
      className="min-w-0 rounded-card bg-white p-4 shadow-card sm:p-6"
    >
      <div>
        <h3 className="text-base font-semibold text-slate-900 sm:text-lg">
          Income vs. Expenses
        </h3>
        <p className="text-xs text-slate-500">
          6-month cash flow comparison in INR (₹)
        </p>
      </div>

      {!hasVisibleSeriesData ? (
        <div className="mt-4 flex min-h-64 flex-col items-center justify-center rounded-2xl bg-[#fbfaf6] px-5 py-8 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f0ece4] text-stone-500">
            <BarChart3 className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-700">
            Your six-month story will appear here
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
            Record income or expenses to compare your monthly cash flow in INR.
          </p>
          <button
            type="button"
            onClick={onOpenAddTransaction}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#ded6c6] bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-[#f7f4ec] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4 text-emerald-700" />
            Add a transaction
          </button>
        </div>
      ) : (
        <div className="mt-4 h-64 w-full min-w-0 sm:h-72">
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 420, height: 256 }}
          >
            <BarChart
              data={[...series]}
              margin={{ top: 8, right: 4, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E8DF"
              />
              <XAxis
                dataKey="label"
                tickFormatter={(label: string) => label.split(' ')[0]}
                tick={{ fill: '#657068', fontSize: 10 }}
                axisLine={{ stroke: '#E5E8DF' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(value: number) => formatCompactINR(value)}
                tick={{ fill: '#657068', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={48}
              />
              <Tooltip content={<MonthlyTrendTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
              />
              <Bar
                dataKey="income"
                name="Income"
                fill="#163D35"
                radius={[6, 6, 0, 0]}
                maxBarSize={32}
              />
              <Bar
                dataKey="expense"
                name="Expenses"
                fill="#E58C70"
                radius={[6, 6, 0, 0]}
                maxBarSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}

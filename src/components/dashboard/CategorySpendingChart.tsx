import { PieChart as PieChartIcon, Plus } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import {
  formatYearMonthLabel,
  type CategoryBreakdownItem,
} from '../../utils/analytics'
import { formatINR } from '../../utils/formatters'

export interface CategorySpendingChartProps {
  breakdown: readonly CategoryBreakdownItem[]
  selectedMonth: string
  totalExpenses: number
  onOpenAddExpense: () => void
}

interface DonutTooltipPayloadItem {
  payload?: CategoryBreakdownItem
}

interface DonutTooltipProps {
  active?: boolean
  payload?: DonutTooltipPayloadItem[]
}

function CategoryTooltip({ active, payload }: DonutTooltipProps) {
  const item = payload?.[0]?.payload
  if (!active || !item) {
    return null
  }

  return (
    <div className="rounded-xl border border-[#e8e1d3] bg-[#fffefa] px-3 py-2 text-xs shadow-lg">
      <div className="flex items-center gap-2 font-semibold text-slate-900">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span>{item.name}</span>
      </div>
      <p className="mt-1 font-medium text-rose-600">{formatINR(item.amount)}</p>
      <p className="text-slate-500">
        {item.percentage}% ({item.count}{' '}
        {item.count === 1 ? 'expense' : 'expenses'})
      </p>
    </div>
  )
}

const DEFAULT_CATEGORY_CHART_COLORS: Record<string, string> = {
  'cat-food': '#C8E66A',
  'cat-travel': '#163D35',
  'cat-bills': '#E58C70',
  'cat-shopping': '#879A83',
  'cat-health': '#A9BC68',
  'cat-entertainment': '#58776A',
  'cat-other-expense': '#657068',
}

export function CategorySpendingChart({
  breakdown,
  selectedMonth,
  totalExpenses,
  onOpenAddExpense,
}: CategorySpendingChartProps) {
  const monthLabel = formatYearMonthLabel(selectedMonth, 'short')
  const chartBreakdown = breakdown.map((item) => ({
    ...item,
    color: DEFAULT_CATEGORY_CHART_COLORS[item.categoryId] ?? item.color,
  }))

  return (
    <section
      aria-label="Category spending breakdown"
      className="min-w-0 rounded-card bg-white p-4 shadow-card sm:p-6"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900 sm:text-lg">
            Category Spending
          </h3>
          <p className="text-xs text-slate-500">
            Your spending, grouped by category · {monthLabel}
          </p>
        </div>
        {totalExpenses > 0 ? (
          <span className="rounded-full bg-rose-50 px-3 py-1.5 text-sm font-semibold tabular-nums text-rose-700">
            {formatINR(totalExpenses)}
          </span>
        ) : null}
      </div>

      {breakdown.length === 0 ? (
        <div className="m-3 flex min-h-64 flex-col items-center justify-center rounded-2xl bg-[#fbfaf6] px-5 py-8 text-center sm:m-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f0ece4] text-stone-500">
            <PieChartIcon className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-700">
            Your spending map starts with one expense
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
            Add an expense to see where your money goes across categories for {monthLabel}.
          </p>
          <button
            type="button"
            onClick={onOpenAddExpense}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-control bg-soft-coral px-4 py-2 text-sm font-semibold text-charcoal transition hover:bg-rose-300 focus:outline-none focus:ring-2 focus:ring-soft-coral focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Add an expense
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <div className="relative h-56 w-full min-w-0 sm:h-60">
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 280, height: 224 }}
            >
              <PieChart>
                <Pie
                  data={chartBreakdown}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius="72%"
                  paddingAngle={2}
                  stroke="#ffffff"
                  strokeWidth={2}
                >
                  {chartBreakdown.map((entry) => (
                    <Cell key={entry.categoryId} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CategoryTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-medium text-stone-500">
                Total spent
              </span>
              <span className="mt-0.5 font-serif text-lg font-bold tabular-nums text-rose-700">
                {formatINR(totalExpenses, { showDecimals: false })}
              </span>
            </div>
          </div>

          <ul className="space-y-2">
            {chartBreakdown.map((item) => (
              <li
                key={item.categoryId}
                className="rounded-control bg-warm-ivory/80 px-3 py-3 sm:px-4"
              >
                <div className="flex min-w-0 items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white shadow-sm"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate text-sm font-semibold text-stone-800">
                      {item.name}
                    </span>
                  </div>
                  <span className="shrink-0 font-serif text-base font-semibold tabular-nums text-rose-700">
                    {formatINR(item.amount)}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div
                    className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-[#eee9df]"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(0, Math.min(item.percentage, 100))}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                  <span className="w-20 shrink-0 text-right text-xs font-medium tabular-nums text-stone-500">
                    {item.percentage}% of spend
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

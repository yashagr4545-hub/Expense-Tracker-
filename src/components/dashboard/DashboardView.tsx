import { Calendar, Plus, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Category, Transaction } from '../../types/finance'
import {
  buildMonthlyTrendSeries,
  calculateCategoryBreakdown,
  calculateMonthlySummary,
  formatYearMonthLabel,
  getAvailableMonths,
  getCurrentYearMonth,
} from '../../utils/analytics'
import {
  calculateTotals,
  sortTransactionsNewestFirst,
} from '../../utils/transactions'
import { CategorySpendingChart } from './CategorySpendingChart'
import { MonthlyComparisonChart } from './MonthlyComparisonChart'
import { RecentTransactions } from './RecentTransactions'
import { SummaryCards } from './SummaryCards'
import { MonthlyBudgetCard } from './MonthlyBudgetCard'

export interface DashboardViewProps {
  transactions: readonly Transaction[]
  categories: readonly Category[]
  onNavigateToTransactions: () => void
  onOpenAddTransaction: () => void
  budgets: Record<string, number>
  onSetMonthlyBudget: (month: string, amount: number) => void
  onLoadDemoData: () => void
  onOpenAddExpense: (categoryId?: string) => void
}

export function DashboardView({
  transactions,
  categories,
  onNavigateToTransactions,
  onOpenAddTransaction,
  budgets,
  onSetMonthlyBudget,
  onLoadDemoData,
  onOpenAddExpense,
}: DashboardViewProps) {
  const currentMonth = useMemo(() => getCurrentYearMonth(), [])
  const availableMonths = useMemo(
    () => getAvailableMonths(transactions, currentMonth),
    [transactions, currentMonth],
  )

  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonth)

  const effectiveMonth = availableMonths.includes(selectedMonth)
    ? selectedMonth
    : currentMonth

  const monthlySummary = useMemo(
    () => calculateMonthlySummary(transactions, effectiveMonth),
    [transactions, effectiveMonth],
  )

  const overallTotals = useMemo(
    () => calculateTotals(transactions),
    [transactions],
  )

  const categoryBreakdown = useMemo(
    () =>
      calculateCategoryBreakdown(transactions, categories, {
        yearMonth: effectiveMonth,
        type: 'expense',
      }),
    [transactions, categories, effectiveMonth],
  )

  const trendSeries = useMemo(
    () => buildMonthlyTrendSeries(transactions, effectiveMonth, 6),
    [transactions, effectiveMonth],
  )

  const sortedTransactions = useMemo(
    () => sortTransactionsNewestFirst(transactions),
    [transactions],
  )

  const recentExpenseCategories = useMemo(() => {
    const usedCategoryIds = new Set<string>()
    const recentCategories: Category[] = []
    const recentExpenses = transactions
      .filter((transaction) => transaction.type === 'expense')
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

    for (const transaction of recentExpenses) {
      if (usedCategoryIds.has(transaction.categoryId)) continue
      const category = categories.find(
        (item) => item.id === transaction.categoryId && item.type === 'expense',
      )
      if (!category) continue
      usedCategoryIds.add(category.id)
      recentCategories.push(category)
      if (recentCategories.length === 4) break
    }

    return recentCategories
  }, [transactions, categories])

  return (
    <div className="space-y-6 sm:space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
            Monthly overview
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            Your money, in focus
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            A clear view of your cash flow and spending plan.
          </p>
        </div>

        <div className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white/80 p-2 shadow-sm sm:w-auto sm:justify-start sm:bg-transparent sm:p-0 sm:shadow-none">
          <div className="flex items-center gap-2 pl-2 sm:pl-0">
            <label
              htmlFor="dashboard-month-select"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600"
            >
              <Calendar className="h-4 w-4 text-emerald-700" />
              <span>Viewing</span>
            </label>
            <select
              id="dashboard-month-select"
              aria-label="Select dashboard month"
              value={effectiveMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
              className="min-h-11 min-w-0 rounded-control border-0 bg-sage/70 px-3 text-sm font-semibold text-charcoal outline-none transition focus-visible:ring-2 focus-visible:ring-forest-green"
            >
              {availableMonths.map((ym) => (
                <option key={ym} value={ym}>
                  {formatYearMonthLabel(ym, 'long')}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <SummaryCards
        summary={monthlySummary}
        overallBalance={overallTotals.balance}
      />

      <MonthlyBudgetCard
        key={`${effectiveMonth}:${budgets[effectiveMonth] ?? 0}`}
        yearMonth={effectiveMonth}
        budget={budgets[effectiveMonth] ?? 0}
        spent={monthlySummary.totalExpenses}
        onSave={onSetMonthlyBudget}
      />

      {transactions.length === 0 ? (
        <section
          aria-labelledby="getting-started-title"
          className="rounded-card bg-sage/60 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6"
        >
          <div className="max-w-xl">
            <h3 id="getting-started-title" className="text-base font-semibold text-charcoal">
              Start your money journal
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Add your own transaction to bring your spending and budget to life.
            </p>
          </div>
          <div className="mt-4 flex shrink-0 flex-col gap-2 sm:mt-0 sm:items-start">
            <button
              type="button"
              onClick={onOpenAddTransaction}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control bg-forest-green px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-forest-green focus:ring-offset-2 sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Add Your First Transaction
            </button>
            <button
              type="button"
              onClick={onLoadDemoData}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-slate-200 bg-white/80 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-forest-green sm:w-auto"
            >
              <Sparkles className="h-4 w-4 text-forest-green" />
              Load Sample Student Transactions
            </button>
            <p className="max-w-xs text-xs leading-relaxed text-slate-500 sm:pl-3">
              Optional preview: click to add sample student entries for meals, transit, mobile recharge, and pocket money. Nothing loads automatically.
            </p>
          </div>
        </section>
      ) : null}

      {recentExpenseCategories.length > 0 ? (
        <section aria-label="Recently used expense categories" className="rounded-card bg-white p-4 shadow-card sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">Add to a recent category</h3>
            <p className="text-xs text-slate-500">Opens the expense form with the category selected.</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {recentExpenseCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => onOpenAddExpense(category.id)}
                className="inline-flex min-h-11 items-center gap-2 rounded-control bg-sage/60 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-lime/60 focus:outline-none focus:ring-2 focus:ring-forest-green"
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: category.color }} />
                {category.name}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]">
        <CategorySpendingChart
          breakdown={categoryBreakdown}
          selectedMonth={effectiveMonth}
          totalExpenses={monthlySummary.totalExpenses}
          onOpenAddExpense={() => onOpenAddExpense()}
        />

        <MonthlyComparisonChart
          series={trendSeries}
          hasAnyTransactions={transactions.length > 0}
          onOpenAddTransaction={onOpenAddTransaction}
        />
      </div>

      <RecentTransactions
        transactions={sortedTransactions}
        categories={categories}
        onViewAll={onNavigateToTransactions}
      />

    </div>
  )
}

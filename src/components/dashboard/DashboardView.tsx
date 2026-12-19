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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Financial Dashboard
          </h2>
          <p className="text-sm text-slate-500">
            Track your income, spending breakdown, and monthly balance in INR.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <label
              htmlFor="dashboard-month-select"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600"
            >
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>Month:</span>
            </label>
            <select
              id="dashboard-month-select"
              aria-label="Select dashboard month"
              value={effectiveMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 shadow-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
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

      <MonthlyBudgetCard
        yearMonth={effectiveMonth}
        budget={budgets[effectiveMonth] ?? 0}
        spent={monthlySummary.totalExpenses}
        onSave={onSetMonthlyBudget}
      />

      {transactions.length === 0 ? (
        <section
          aria-labelledby="getting-started-title"
          className="rounded-3xl border border-[#e8e1d3] bg-[#f7f4ec] p-5 shadow-sm shadow-stone-900/5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6"
        >
          <div className="max-w-xl">
            <h3 id="getting-started-title" className="text-base font-semibold text-stone-900">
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
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Add Your First Transaction
            </button>
            <button
              type="button"
              onClick={onLoadDemoData}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#e4dccb] bg-white/70 px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-stone-400 sm:w-auto"
            >
              <Sparkles className="h-4 w-4 text-emerald-700" />
              Load Sample Student Transactions
            </button>
            <p className="max-w-xs text-xs leading-relaxed text-slate-500 sm:pl-3">
              Optional preview: click to add sample student entries for meals, transit, mobile recharge, and pocket money. Nothing loads automatically.
            </p>
          </div>
        </section>
      ) : null}

      <SummaryCards
        summary={monthlySummary}
        overallBalance={overallTotals.balance}
      />

      {recentExpenseCategories.length > 0 ? (
        <section aria-label="Recently used expense categories" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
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
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: category.color }} />
                {category.name}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <CategorySpendingChart
        breakdown={categoryBreakdown}
        selectedMonth={effectiveMonth}
        totalExpenses={monthlySummary.totalExpenses}
        onOpenAddExpense={() => onOpenAddExpense()}
      />

      <RecentTransactions
        transactions={sortedTransactions}
        categories={categories}
        onViewAll={onNavigateToTransactions}
      />

      <MonthlyComparisonChart
        series={trendSeries}
        hasAnyTransactions={transactions.length > 0}
        onOpenAddTransaction={onOpenAddTransaction}
      />
    </div>
  )
}

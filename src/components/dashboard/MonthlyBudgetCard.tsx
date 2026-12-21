import { useState, type FormEvent } from 'react'
import { formatYearMonthLabel } from '../../utils/analytics'
import { formatINR } from '../../utils/formatters'

interface MonthlyBudgetCardProps {
  yearMonth: string
  budget: number
  spent: number
  onSave: (month: string, amount: number) => void
}

export function MonthlyBudgetCard({
  yearMonth,
  budget,
  spent,
  onSave,
}: MonthlyBudgetCardProps) {
  const [amount, setAmount] = useState(budget > 0 ? String(budget) : '')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsed = amount.trim() ? Number(amount) : 0
    if (Number.isFinite(parsed) && parsed >= 0) {
      onSave(yearMonth, parsed)
    }
  }

  const progress = budget > 0 ? (spent / budget) * 100 : 0
  const remaining = budget - spent
  const overBudget = budget > 0 && remaining < 0

  return (
    <section
      aria-label="Monthly budget"
      className="overflow-hidden rounded-card bg-sage/45 p-5 text-charcoal shadow-card sm:p-7"
    >
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-slate-200 bg-white/75 px-3 py-1 text-xs font-semibold tracking-wide text-slate-700">
              {formatYearMonthLabel(yearMonth, 'long')}
            </span>
            <span className="text-xs font-medium text-slate-600">Monthly money journal</span>
          </div>
          <h3 className="mt-5 text-sm font-semibold text-slate-700">
            Left to spend
          </h3>
          {budget > 0 ? (
            <p className={`mt-1 break-words font-display text-4xl font-bold leading-tight tracking-tight tabular-nums sm:text-6xl ${overBudget ? 'text-rose-700' : 'text-forest-green'}`}>
              {formatINR(remaining)}
            </p>
          ) : (
            <p className="mt-1 font-display text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
              Set a budget
            </p>
          )}
          <p className={`mt-2 text-sm font-medium ${budget > 0 ? (overBudget ? 'text-rose-700' : 'text-forest-green') : 'text-slate-600'}`}>
            {budget > 0
              ? overBudget
                ? `${formatINR(Math.abs(remaining))} over your monthly budget`
                : `${formatINR(remaining)} available this month`
              : 'Choose a monthly limit to see how much you have available.'}
          </p>

          {budget > 0 ? (
            <div className="mt-6 max-w-2xl">
              <div className="mb-2 flex items-center justify-between text-xs font-medium">
                <span className="text-slate-700">Budget used</span>
                <span className={overBudget ? 'text-rose-700' : 'text-forest-green'}>
                  {Math.round(progress)}%
                </span>
              </div>
              <div
                className="h-3 overflow-hidden rounded-full bg-forest-green ring-1 ring-inset ring-forest-green"
                role="progressbar"
                aria-valuenow={Math.max(0, Math.min(100, Math.round(progress)))}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Budget used"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${overBudget ? 'bg-soft-coral' : 'bg-lime'}`}
                  style={{ width: `${Math.max(0, Math.min(progress, 100))}%` }}
                />
              </div>
            </div>
          ) : null}

          <div className="mt-6 flex max-w-2xl flex-wrap gap-x-9 gap-y-4 border-t border-slate-200/80 pt-4">
            <div>
              <p className="text-xs font-medium text-slate-600">Monthly budget</p>
              <p className="mt-1 break-words text-base font-semibold tabular-nums text-charcoal sm:text-lg">
                {budget > 0 ? formatINR(budget) : 'Not set'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-600">Spent so far</p>
              <p className="mt-1 break-words text-base font-semibold tabular-nums text-rose-600 sm:text-lg">
                {formatINR(spent)}
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full rounded-card bg-white/85 p-4 shadow-card sm:p-5"
        >
          <label
            className="mb-2 block text-sm font-semibold text-charcoal"
            htmlFor="monthly-budget"
          >
            {budget > 0 ? 'Update your budget' : 'Set your monthly budget'}
          </label>
          <div className="flex min-h-12 items-center rounded-control border border-slate-200 bg-warm-ivory px-3 focus-within:border-forest-green focus-within:ring-2 focus-within:ring-emerald-700/15">
            <span aria-hidden="true" className="text-sm font-semibold text-slate-600">₹</span>
            <input
              id="monthly-budget"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              placeholder="e.g. 10,000"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              aria-describedby="monthly-budget-help"
              className="min-h-11 min-w-0 flex-1 bg-transparent px-2 py-3 text-base text-charcoal outline-none placeholder:text-slate-400 sm:text-sm"
            />
          </div>
          <button
            type="submit"
            className="mt-3 min-h-11 w-full rounded-control bg-forest-green px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-green"
          >
            Save Budget
          </button>
          <p id="monthly-budget-help" className="mt-3 text-xs leading-relaxed text-slate-600">
            This budget is saved for {formatYearMonthLabel(yearMonth, 'long')}.
          </p>
        </form>
      </div>
    </section>
  )
}

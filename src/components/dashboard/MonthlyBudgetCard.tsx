import { useEffect, useState, type FormEvent } from 'react'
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

  useEffect(() => {
    setAmount(budget > 0 ? String(budget) : '')
  }, [budget, yearMonth])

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
      className="overflow-hidden rounded-[2rem] border border-[#e8e1d3] bg-[#f7f4ec] p-5 text-stone-900 shadow-sm shadow-stone-900/5 sm:p-7"
    >
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#dfd6c4] bg-white/60 px-3 py-1 text-xs font-semibold tracking-wide text-stone-600">
              {formatYearMonthLabel(yearMonth, 'long')}
            </span>
            <span className="text-xs font-medium text-stone-500">Monthly money journal</span>
          </div>
          <h3 className="mt-5 text-sm font-semibold text-stone-600">
            Left to spend
          </h3>
          {budget > 0 ? (
            <p className={`mt-1 break-words font-serif text-4xl font-semibold leading-tight tracking-tight tabular-nums sm:text-6xl ${overBudget ? 'text-rose-700' : 'text-emerald-800'}`}>
              {formatINR(remaining)}
            </p>
          ) : (
            <p className="mt-1 font-serif text-3xl font-semibold tracking-tight text-stone-800 sm:text-4xl">
              Set a budget
            </p>
          )}
          <p className={`mt-2 text-sm font-medium ${budget > 0 ? (overBudget ? 'text-rose-700' : 'text-emerald-800') : 'text-stone-500'}`}>
            {budget > 0
              ? overBudget
                ? `${formatINR(Math.abs(remaining))} over your monthly budget`
                : `${formatINR(remaining)} available this month`
              : 'Choose a monthly limit to see how much you have available.'}
          </p>

          {budget > 0 ? (
            <div className="mt-6 max-w-2xl">
              <div className="mb-2 flex items-center justify-between text-xs font-medium">
                <span className="text-stone-600">Budget used</span>
                <span className={overBudget ? 'text-rose-700' : 'text-emerald-800'}>
                  {Math.round(progress)}%
                </span>
              </div>
              <div
                className="h-3 overflow-hidden rounded-full bg-[#e5dece] ring-1 ring-inset ring-[#d9d0bd]"
                role="progressbar"
                aria-valuenow={Math.max(0, Math.min(100, Math.round(progress)))}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Budget used"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${overBudget ? 'bg-rose-600' : 'bg-emerald-700'}`}
                  style={{ width: `${Math.max(0, Math.min(progress, 100))}%` }}
                />
              </div>
            </div>
          ) : null}

          <div className="mt-6 grid max-w-2xl grid-cols-1 gap-3 min-[420px]:grid-cols-2">
            <div className="rounded-2xl border border-[#e8e1d3] bg-white/75 px-4 py-3 sm:px-5 sm:py-4">
              <p className="text-xs font-medium text-stone-500">Monthly budget</p>
              <p className="mt-1 break-words text-base font-semibold tabular-nums text-stone-900 sm:text-lg">
                {budget > 0 ? formatINR(budget) : 'Not set'}
              </p>
            </div>
            <div className="rounded-2xl border border-[#e8e1d3] bg-white/75 px-4 py-3 sm:px-5 sm:py-4">
              <p className="text-xs font-medium text-stone-500">Spent so far</p>
              <p className="mt-1 break-words text-base font-semibold tabular-nums text-rose-700 sm:text-lg">
                {formatINR(spent)}
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full rounded-2xl border border-[#e8e1d3] bg-white/80 p-4 shadow-sm shadow-stone-900/5 sm:p-5"
        >
          <label
            className="mb-2 block text-sm font-semibold text-stone-800"
            htmlFor="monthly-budget"
          >
            {budget > 0 ? 'Update your budget' : 'Set your monthly budget'}
          </label>
          <div className="flex min-h-12 items-center rounded-xl border border-[#ded6c6] bg-[#fbfaf6] px-3 focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/15">
            <span aria-hidden="true" className="text-sm font-medium text-stone-500">₹</span>
            <input
              id="monthly-budget"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              placeholder="e.g. 10,000"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm text-stone-900 outline-none placeholder:text-stone-400"
            />
          </div>
          <button
            type="submit"
            className="mt-3 min-h-11 w-full rounded-xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
          >
            Save Budget
          </button>
          <p className="mt-3 text-xs leading-relaxed text-stone-500">
            This budget is saved for {formatYearMonthLabel(yearMonth, 'long')}.
          </p>
        </form>
      </div>
    </section>
  )
}

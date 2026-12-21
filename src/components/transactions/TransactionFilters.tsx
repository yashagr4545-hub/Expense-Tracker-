import { RotateCcw, Search, X } from 'lucide-react'
import type { Category, FilterState, TransactionType } from '../../types/finance'
import { hasActiveFilters } from '../../utils/transactions'

export interface TransactionFiltersProps {
  filters: FilterState
  categories: readonly Category[]
  availableTags: readonly string[]
  onChange: (next: FilterState) => void
  onReset: () => void
}

export function TransactionFilters({
  filters,
  categories,
  availableTags,
  onChange,
  onReset,
}: TransactionFiltersProps) {
  const active = hasActiveFilters(filters)
  const visibleCategories =
    filters.type === 'all'
      ? categories
      : categories.filter((cat) => cat.type === filters.type)

  const handleTypeChange = (nextType: TransactionType | 'all') => {
    const categoryStillValid =
      nextType === 'all' ||
      filters.categoryId === 'all' ||
      categories.some(
        (cat) => cat.id === filters.categoryId && cat.type === nextType,
      )

    onChange({
      ...filters,
      type: nextType,
      categoryId: categoryStillValid ? filters.categoryId : 'all',
    })
  }

  return (
    <section
      aria-label="Filter transactions"
      className="rounded-card border border-slate-200 bg-white p-4 shadow-card sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <h2 className="text-sm font-semibold text-charcoal">
          Search &amp; Filters
        </h2>
        {active ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-control px-2.5 py-1 text-xs font-semibold text-forest-green transition hover:bg-sage"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset filters</span>
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0 sm:col-span-2 lg:col-span-2">
          <label htmlFor="filter-search" className="sr-only">
            Search transactions
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="filter-search"
              type="text"
              placeholder="Search note, category, tag, or amount..."
              value={filters.search}
              onChange={(event) =>
                onChange({ ...filters, search: event.target.value })
              }
              className="min-h-11 w-full min-w-0 rounded-control border border-slate-200 bg-warm-ivory py-2 pr-8 pl-9 text-sm text-charcoal outline-none transition placeholder:text-slate-400 focus:border-forest-green focus:ring-2 focus:ring-emerald-100 lg:min-h-0"
            />
            {filters.search ? (
              <button
                type="button"
                onClick={() => onChange({ ...filters, search: '' })}
                aria-label="Clear search"
                className="absolute top-1/2 right-1 -translate-y-1/2 rounded-lg p-2 text-slate-500 transition hover:bg-sage hover:text-charcoal"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        <div>
          <label
            htmlFor="filter-type"
            className="mb-1 block text-xs font-medium text-slate-500 lg:sr-only"
          >
            Type
          </label>
          <select
            id="filter-type"
            aria-label="Filter by type"
            value={filters.type}
            onChange={(event) =>
              handleTypeChange(event.target.value as TransactionType | 'all')
            }
            className="min-h-11 w-full min-w-0 rounded-control border border-slate-200 bg-warm-ivory px-3 py-2 text-sm text-charcoal outline-none transition focus:border-forest-green focus:ring-2 focus:ring-emerald-100 lg:min-h-0"
          >
            <option value="all">All Types</option>
            <option value="expense">Expenses</option>
            <option value="income">Income</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="mb-1 block text-xs font-medium text-slate-500 lg:sr-only"
          >
            Category
          </label>
          <select
            id="filter-category"
            aria-label="Filter by category"
            value={filters.categoryId}
            onChange={(event) =>
              onChange({ ...filters, categoryId: event.target.value })
            }
            className="min-h-11 w-full min-w-0 rounded-control border border-slate-200 bg-warm-ivory px-3 py-2 text-sm text-charcoal outline-none transition focus:border-forest-green focus:ring-2 focus:ring-emerald-100 lg:min-h-0"
          >
            <option value="all">All Categories</option>
            {visibleCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-tag"
            className="mb-1 block text-xs font-medium text-slate-500 lg:sr-only"
          >
            Tag
          </label>
          <select
            id="filter-tag"
            aria-label="Filter by tag"
            value={filters.tag}
            onChange={(event) =>
              onChange({ ...filters, tag: event.target.value })
            }
            className="min-h-11 w-full min-w-0 rounded-control border border-slate-200 bg-warm-ivory px-3 py-2 text-sm text-charcoal outline-none transition focus:border-forest-green focus:ring-2 focus:ring-emerald-100 lg:min-h-0"
          >
            <option value="all">All Tags</option>
            {availableTags.map((tag) => (
              <option key={tag} value={tag}>
                #{tag}
              </option>
            ))}
          </select>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-2 sm:col-span-2 lg:col-span-2">
          <div>
            <label
              htmlFor="filter-date-from"
              className="mb-1 block text-xs font-medium text-slate-500 lg:sr-only"
            >
              From
            </label>
            <input
              id="filter-date-from"
              type="date"
              aria-label="From date"
              title="From date"
              value={filters.dateFrom}
              onChange={(event) =>
                onChange({ ...filters, dateFrom: event.target.value })
              }
              className="min-h-11 w-full min-w-0 rounded-control border border-slate-200 bg-warm-ivory px-1.5 py-2 text-[11px] text-charcoal outline-none transition focus:border-forest-green focus:ring-2 focus:ring-emerald-100 sm:px-2.5 sm:text-xs lg:min-h-0"
            />
          </div>
          <div>
            <label
              htmlFor="filter-date-to"
              className="mb-1 block text-xs font-medium text-slate-500 lg:sr-only"
            >
              To
            </label>
            <input
              id="filter-date-to"
              type="date"
              aria-label="To date"
              title="To date"
              value={filters.dateTo}
              onChange={(event) =>
                onChange({ ...filters, dateTo: event.target.value })
              }
              className="min-h-11 w-full min-w-0 rounded-control border border-slate-200 bg-warm-ivory px-1.5 py-2 text-[11px] text-charcoal outline-none transition focus:border-forest-green focus:ring-2 focus:ring-emerald-100 sm:px-2.5 sm:text-xs lg:min-h-0"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

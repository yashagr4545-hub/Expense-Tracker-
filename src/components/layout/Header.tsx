import {
  HardDriveDownload,
  LayoutDashboard,
  ListOrdered,
  Plus,
  Tags,
} from 'lucide-react'

export type AppView = 'dashboard' | 'transactions'

export interface HeaderProps {
  activeView: AppView
  onChangeView: (view: AppView) => void
  onOpenAddTransaction: () => void
  onOpenManageCategories: () => void
  onOpenBackup: () => void
}

export function Header({
  activeView,
  onChangeView,
  onOpenAddTransaction,
  onOpenManageCategories,
  onOpenBackup,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-lg font-bold text-white shadow-xs"
          >
            ₹
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Penny Track
            </h1>
            <p className="text-xs text-slate-500">
              Personal Expense Tracker (INR)
            </p>
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="order-3 flex w-full items-center gap-1 rounded-xl bg-slate-100 p-1 lg:order-none lg:w-auto"
        >
          <button
            type="button"
            onClick={() => onChangeView('dashboard')}
            aria-current={activeView === 'dashboard' ? 'page' : undefined}
            className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition lg:min-h-0 lg:flex-initial ${
              activeView === 'dashboard'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeView('transactions')}
            aria-current={activeView === 'transactions' ? 'page' : undefined}
            className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition lg:min-h-0 lg:flex-initial ${
              activeView === 'transactions'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ListOrdered className="h-4 w-4" />
            <span>Transactions</span>
          </button>
        </nav>

        <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenBackup}
            aria-label="Backup and Restore"
            title="Backup & Restore"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <HardDriveDownload className="h-4 w-4 text-slate-500" />
            <span className="hidden md:inline">Backup</span>
          </button>
          <button
            type="button"
            onClick={onOpenManageCategories}
            aria-label="Manage Categories"
            title="Manage Categories"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Tags className="h-4 w-4 text-slate-500" />
            <span className="hidden md:inline">Categories</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddTransaction}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-700 sm:flex-initial"
          >
            <Plus className="h-4 w-4" />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>
    </header>
  )
}

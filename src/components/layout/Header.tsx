import {
  HardDriveDownload,
  LayoutDashboard,
  ListOrdered,
  Plus,
  Tags,
  WalletCards,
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
  const activeLinkClass = (view: AppView) =>
    activeView === view
      ? 'bg-lime text-forest-green shadow-sm'
      : 'text-slate-600 hover:bg-white/70 hover:text-forest-green'

  const mobileItemClass = (isActive = false) =>
    `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-semibold transition ${isActive ? 'text-forest-green' : 'text-slate-500 hover:text-forest-green'}`

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-warm-ivory/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:py-4">
          <div className="flex shrink-0 items-center gap-3">
            <span aria-hidden="true" className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-green text-lg font-bold text-lime shadow-sm">
              ₹
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-charcoal sm:text-2xl">Penny Track</h1>
              <p className="text-xs font-medium text-slate-500">Personal Finance</p>
            </div>
          </div>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 rounded-2xl bg-sage/70 p-1.5 lg:flex">
            <button type="button" onClick={() => onChangeView('dashboard')} aria-current={activeView === 'dashboard' ? 'page' : undefined} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${activeLinkClass('dashboard')}`}>
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </button>
            <button type="button" onClick={() => onChangeView('transactions')} aria-current={activeView === 'transactions' ? 'page' : undefined} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${activeLinkClass('transactions')}`}>
              <ListOrdered className="h-4 w-4" />
              <span>Transactions</span>
            </button>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <button type="button" onClick={onOpenBackup} aria-label="Backup and Restore" title="Backup & Restore" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-forest-green">
              <HardDriveDownload className="h-4 w-4" />
              <span>Backup</span>
            </button>
            <button type="button" onClick={onOpenManageCategories} aria-label="Manage Categories" title="Manage Categories" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-forest-green">
              <Tags className="h-4 w-4" />
              <span>Categories</span>
            </button>
            <button type="button" onClick={onOpenAddTransaction} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-forest-green px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700">
              <Plus className="h-4 w-4 text-lime" />
              <span>Add Transaction</span>
            </button>
          </div>
        </div>
      </header>

      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200/80 bg-white/95 px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(37_43_40_/_0.08)] backdrop-blur-xl lg:hidden">
        <button type="button" onClick={() => onChangeView('dashboard')} aria-label="Go to dashboard" aria-current={activeView === 'dashboard' ? 'page' : undefined} className={mobileItemClass(activeView === 'dashboard')}>
          <LayoutDashboard className="h-5 w-5" />
          <span>Home</span>
        </button>
        <button type="button" onClick={() => onChangeView('transactions')} aria-label="Open transactions" aria-current={activeView === 'transactions' ? 'page' : undefined} className={mobileItemClass(activeView === 'transactions')}>
          <ListOrdered className="h-5 w-5" />
          <span>Activity</span>
        </button>
        <button type="button" onClick={onOpenAddTransaction} aria-label="Create new transaction" className="flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-1 text-[10px] font-semibold text-forest-green">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-green text-lime shadow-sm"><Plus className="h-5 w-5" /></span>
          <span>Add</span>
        </button>
        <button type="button" onClick={onOpenManageCategories} aria-label="Category settings" className={mobileItemClass()}>
          <Tags className="h-5 w-5" />
          <span>Categories</span>
        </button>
        <button type="button" onClick={onOpenBackup} aria-label="Open backup tools" className={mobileItemClass()}>
          <WalletCards className="h-5 w-5" />
          <span>Backup</span>
        </button>
      </nav>
    </>
  )
}

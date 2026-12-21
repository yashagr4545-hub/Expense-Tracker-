import { AlertCircle, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CategoryManagerModal } from './components/categories/CategoryManagerModal'
import { DataBackupModal } from './components/backup/DataBackupModal'
import { ConfirmDialog } from './components/common/ConfirmDialog'
import { DashboardView } from './components/dashboard/DashboardView'
import { Header, type AppView } from './components/layout/Header'
import { TransactionFilters } from './components/transactions/TransactionFilters'
import { TransactionFormModal } from './components/transactions/TransactionFormModal'
import { TransactionList } from './components/transactions/TransactionList'
import { TransactionSummaryBar } from './components/transactions/TransactionSummaryBar'
import { FinanceProvider } from './context/FinanceContext'
import { useFinance } from './hooks/useFinance'
import type { FilterState, Transaction, TransactionType } from './types/finance'
import { formatDisplayDate, formatINR } from './utils/formatters'
import { formatYearMonthLabel } from './utils/analytics'
import {
  calculateTotals,
  extractUniqueTags,
  filterTransactions,
  hasActiveFilters,
  INITIAL_FILTER_STATE,
} from './utils/transactions'

function AppContent() {
  const {
    transactions,
    categories,
    budgets,
    recoveredFromCorruption,
    saveError,
    dismissRecoveryNotice,
    deleteTransaction,
    setMonthlyBudget,
    loadDemoData,
  } = useFinance()

  const [activeView, setActiveView] = useState<AppView>('dashboard')
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTER_STATE)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [newTransactionType, setNewTransactionType] = useState<TransactionType>('expense')
  const [newTransactionCategoryId, setNewTransactionCategoryId] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null)
  const [deletingTransaction, setDeletingTransaction] =
    useState<Transaction | null>(null)
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false)

  const availableTags = useMemo(
    () => extractUniqueTags(transactions),
    [transactions],
  )

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, categories, filters),
    [transactions, categories, filters],
  )

  const totals = useMemo(
    () => calculateTotals(filteredTransactions),
    [filteredTransactions],
  )

  const isFiltered = hasActiveFilters(filters)

  const openAddModal = (
    type: TransactionType = 'expense',
    categoryId: string | null = null,
  ) => {
    setEditingTransaction(null)
    setNewTransactionType(type)
    setNewTransactionCategoryId(categoryId)
    setIsFormOpen(true)
  }

  useEffect(() => {
    if (!successMessage) return
    const timeoutId = window.setTimeout(() => setSuccessMessage(null), 3200)
    return () => window.clearTimeout(timeoutId)
  }, [successMessage])

  const openEditModal = (transaction: Transaction) => {
    setEditingTransaction(transaction)
    setIsFormOpen(true)
  }

  const closeFormModal = () => {
    setIsFormOpen(false)
    setEditingTransaction(null)
  }

  const handleConfirmDelete = () => {
    if (!deletingTransaction) {
      return
    }
    const result = deleteTransaction(deletingTransaction.id)
    if (result.ok) {
      setSuccessMessage(
        `${deletingTransaction.type === 'expense' ? 'Expense' : 'Income'} deleted · ${formatINR(deletingTransaction.amount)}`,
      )
    }
    setDeletingTransaction(null)
  }

  const deletingCategoryName = deletingTransaction
    ? (categories.find((cat) => cat.id === deletingTransaction.categoryId)
        ?.name ?? 'Uncategorized')
    : ''

  return (
    <div className="min-h-screen bg-warm-ivory text-slate-900">
      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenAddTransaction={() => openAddModal()}
        onOpenManageCategories={() => setIsCategoryModalOpen(true)}
        onOpenBackup={() => setIsBackupModalOpen(true)}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 pb-28 sm:px-6 sm:pt-8 lg:pb-8">
        {successMessage ? (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-24 right-4 left-4 z-50 ml-auto max-w-sm rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-emerald-800 shadow-lg sm:right-6 sm:left-auto"
          >
            {successMessage}
          </div>
        ) : null}
        {recoveredFromCorruption ? (
          <div
            role="status"
            className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p>
                Saved browser data was unreadable and has been safely reset to
                default categories so Penny Track can continue normally.
              </p>
            </div>
            <button
              type="button"
              onClick={dismissRecoveryNotice}
              aria-label="Dismiss notice"
              className="rounded p-1 text-rose-700 hover:bg-rose-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {saveError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <p>Unable to save changes to browser storage: {saveError}</p>
          </div>
        ) : null}

        {activeView === 'dashboard' ? (
          <DashboardView
            transactions={transactions}
            categories={categories}
            budgets={budgets}
            onSetMonthlyBudget={(month, amount) => {
              const result = setMonthlyBudget(month, amount)
              if (result.ok) {
                setSuccessMessage(
                  `Budget saved for ${formatYearMonthLabel(month, 'long')}.`,
                )
              }
            }}
            onLoadDemoData={loadDemoData}
            onOpenAddExpense={(categoryId) => openAddModal('expense', categoryId)}
            onNavigateToTransactions={() => setActiveView('transactions')}
            onOpenAddTransaction={() => openAddModal()}
          />
        ) : (
          <div className="space-y-6">
            <TransactionSummaryBar
              totals={totals}
              transactionCount={filteredTransactions.length}
              isFiltered={isFiltered}
            />

            <TransactionFilters
              filters={filters}
              categories={categories}
              availableTags={availableTags}
              onChange={setFilters}
              onReset={() => setFilters(INITIAL_FILTER_STATE)}
            />

            <TransactionList
              transactions={filteredTransactions}
              totalCount={transactions.length}
              categories={categories}
              isFiltered={isFiltered}
              onEdit={openEditModal}
              onDelete={setDeletingTransaction}
              onSelectTag={(tag) => setFilters((prev) => ({ ...prev, tag }))}
              onClearFilters={() => setFilters(INITIAL_FILTER_STATE)}
              onOpenAddTransaction={() => openAddModal()}
            />
          </div>
        )}
      </main>

      <TransactionFormModal
        isOpen={isFormOpen}
        editingTransaction={editingTransaction}
        initialType={newTransactionType}
        initialCategoryId={newTransactionCategoryId}
        onSaveSuccess={(transaction, action) => {
          const categoryName = categories.find((category) => category.id === transaction.categoryId)?.name
          setSuccessMessage(
            `${transaction.type === 'expense' ? 'Expense' : 'Income'} ${action} · ${formatINR(transaction.amount)}${categoryName ? ` in ${categoryName}` : ''}`,
          )
        }}
        onClose={closeFormModal}
      />

      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
      />

      <DataBackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTransaction)}
        title="Delete Transaction"
        message={
          deletingTransaction
            ? `Are you sure you want to delete this ${deletingTransaction.type} of ${formatINR(deletingTransaction.amount)} (${deletingCategoryName} on ${formatDisplayDate(deletingTransaction.date)})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Transaction"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTransaction(null)}
      />
    </div>
  )
}

function App() {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  )
}

export default App

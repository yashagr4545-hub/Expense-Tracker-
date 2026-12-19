import { useContext } from 'react'
import {
  FinanceContext,
  type FinanceContextValue,
} from '../context/financeContextObject'

export function useFinance(): FinanceContextValue {
  const context = useContext(FinanceContext)
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider')
  }
  return context
}

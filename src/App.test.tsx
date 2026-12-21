import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'

describe('App shell and navigation', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders the Dashboard view by default and navigates to Transactions', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: /penny track/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /your money, in focus/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/your six-month story will appear here/i),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /^transactions$/i }))
    expect(
      screen.getByText(/no transactions recorded yet/i),
    ).toBeInTheDocument()
  })
})

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it('renders the header', () => {
    render(<App />)
    expect(screen.getByText('GitOps Workshop')).toBeDefined()
  })

  it('renders the subtitle', () => {
    render(<App />)
    expect(screen.getByText('PlatformCon 2026 Demo UI')).toBeDefined()
  })

  it('renders the create item form', () => {
    render(<App />)
    expect(screen.getByText('Create Item')).toBeDefined()
    expect(screen.getByPlaceholderText('Item name')).toBeDefined()
  })

  it('renders the items section', () => {
    render(<App />)
    expect(screen.getByText(/Items/)).toBeDefined()
  })

  it('renders the architecture section', () => {
    render(<App />)
    expect(screen.getByText('Platform Architecture')).toBeDefined()
  })
})


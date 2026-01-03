import { useState, useEffect } from 'react'
import './App.css'

interface Item {
  id: string
  name: string
  description: string
  created_at: string
}

interface HealthStatus {
  status: string
  timestamp: string
  version?: string
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

function App() {
  const [items, setItems] = useState<Item[]>([])
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [newItemName, setNewItemName] = useState('')
  const [newItemDescription, setNewItemDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchHealth()
    fetchItems()
  }, [])

  const fetchHealth = async () => {
    try {
      const response = await fetch(`${API_URL}/health`)
      const data = await response.json()
      setHealth(data)
    } catch (err) {
      console.error('Failed to fetch health:', err)
    }
  }

  const fetchItems = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/api/items`)
      const data = await response.json()
      setItems(data.items || [])
      setError(null)
    } catch (err) {
      setError('Failed to fetch items. Is the API running?')
      console.error('Failed to fetch items:', err)
    } finally {
      setLoading(false)
    }
  }

  const createItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newItemName.trim()) return

    try {
      const response = await fetch(`${API_URL}/api/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newItemName,
          description: newItemDescription
        })
      })
      
      if (response.ok) {
        setNewItemName('')
        setNewItemDescription('')
        fetchItems()
      }
    } catch (err) {
      setError('Failed to create item')
      console.error('Failed to create item:', err)
    }
  }

  const deleteItem = async (id: string) => {
    try {
      await fetch(`${API_URL}/api/items/${id}`, { method: 'DELETE' })
      fetchItems()
    } catch (err) {
      setError('Failed to delete item')
      console.error('Failed to delete item:', err)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Zero Broken Deploys</h1>
        <p className="subtitle">Multi-Platform GitOps with Automated Quality Gates</p>
        
        {health && (
          <div className={`health-badge ${health.status}`}>
            <span className="health-dot"></span>
            API: {health.status}
            {health.version && <span className="version">v{health.version}</span>}
          </div>
        )}
      </header>

      <main className="main">
        <section className="card">
          <h2>Create Item</h2>
          <form onSubmit={createItem} className="form">
            <input
              type="text"
              placeholder="Item name"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              className="input"
              required
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newItemDescription}
              onChange={(e) => setNewItemDescription(e.target.value)}
              className="input"
            />
            <button type="submit" className="button primary">
              Add Item
            </button>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <h2>Items ({items.length})</h2>
            <button onClick={fetchItems} className="button secondary">
              Refresh
            </button>
          </div>

          {error && <div className="error">{error}</div>}

          {loading ? (
            <div className="loading">Loading...</div>
          ) : items.length === 0 ? (
            <div className="empty">No items yet. Create one above!</div>
          ) : (
            <ul className="items-list">
              {items.map((item) => (
                <li key={item.id} className="item">
                  <div className="item-content">
                    <h3>{item.name}</h3>
                    <p>{item.description || 'No description'}</p>
                    <span className="item-id">{item.id}</span>
                  </div>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="button danger"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card info">
          <h2>Quality Gates</h2>
          <div className="architecture">
            <div className="arch-item">
              <span className="arch-icon">🔍</span>
              <span>CI Quality Gate</span>
            </div>
            <div className="arch-item">
              <span className="arch-icon">🛡️</span>
              <span>Pre-Deploy Gate</span>
            </div>
            <div className="arch-item">
              <span className="arch-icon">✅</span>
              <span>Post-Deploy Gate</span>
            </div>
            <div className="arch-item">
              <span className="arch-icon">📊</span>
              <span>Canary Gate</span>
            </div>
          </div>
        </section>

        <section className="card info">
          <h2>Supported Platforms</h2>
          <div className="architecture">
            <div className="arch-item">
              <span className="arch-icon">🔌</span>
              <span>API Services</span>
            </div>
            <div className="arch-item">
              <span className="arch-icon">🌐</span>
              <span>Web Apps</span>
            </div>
            <div className="arch-item">
              <span className="arch-icon">📱</span>
              <span>Mobile Apps</span>
            </div>
            <div className="arch-item">
              <span className="arch-icon">⚙️</span>
              <span>Workers</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>Zero Broken Deploys • PlatformCon 2026</p>
      </footer>
    </div>
  )
}

export default App


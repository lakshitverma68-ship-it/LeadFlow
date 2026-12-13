import { useEffect, useState } from 'react'
import { getAdminKey, setAdminKey, clearAdminKey } from './adminFetch'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const styles = {
  screen: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
    padding: 24,
    background: '#0b0f19',
    color: '#e5e7eb',
    fontFamily: 'Inter, system-ui, Arial, sans-serif',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    padding: 32,
    borderRadius: 18,
    border: '1px solid rgba(148,163,184,0.2)',
    background: '#111827',
    textAlign: 'center',
  },
  title: { margin: '0 0 8px', fontSize: 24, fontWeight: 800 },
  text: { margin: '0 0 22px', color: '#94a3b8', fontSize: 14, lineHeight: 1.6 },
  input: {
    width: '100%',
    padding: '13px 14px',
    marginBottom: 14,
    borderRadius: 10,
    border: '1px solid #334155',
    background: '#0b0f19',
    color: '#fff',
    fontSize: 15,
    boxSizing: 'border-box',
  },
  button: {
    width: '100%',
    padding: 13,
    border: 0,
    borderRadius: 10,
    background: 'linear-gradient(120deg,#7c3aed,#4f46e5)',
    color: '#fff',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  error: { margin: '0 0 14px', color: '#f87171', fontSize: 14 },
  logout: {
    position: 'fixed',
    right: 16,
    bottom: 16,
    zIndex: 40,
    padding: '8px 14px',
    borderRadius: 10,
    border: '1px solid rgba(148,163,184,0.3)',
    background: '#111827',
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  },
}

function AdminGate({ children }) {
  const [status, setStatus] = useState(getAdminKey() ? 'checking' : 'locked')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // If a password is already saved, check that the server still accepts it.
  useEffect(() => {
    if (status !== 'checking') return

    let cancelled = false

    fetch(`${API_BASE}/api/admin/check`)
      .then(response => {
        if (cancelled) return

        if (response.ok) {
          setStatus('ready')
        } else {
          clearAdminKey()
          setStatus('locked')
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('offline')
      })

    return () => {
      cancelled = true
    }
  }, [status])

  async function handleLogin(event) {
    event.preventDefault()
    setBusy(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.message || 'Wrong password.')
      }

      setAdminKey(password)
      setPassword('')
      setStatus('ready')
    } catch (err) {
      setError(err.message || 'Could not reach the server. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  function handleLogout() {
    clearAdminKey()
    setStatus('locked')
  }

  if (status === 'checking') {
    return (
      <div style={styles.screen}>
        <p style={styles.text}>Checking your login…</p>
      </div>
    )
  }

  if (status === 'offline') {
    return (
      <div style={styles.screen}>
        <div style={styles.card}>
          <h1 style={styles.title}>Server is waking up</h1>
          <p style={styles.text}>
            The free server sleeps when nobody uses it. This can take up to a
            minute. Please try again.
          </p>
          <button
            type="button"
            style={styles.button}
            onClick={() => setStatus('checking')}
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (status === 'locked') {
    return (
      <div style={styles.screen}>
        <form style={styles.card} onSubmit={handleLogin}>
          <h1 style={styles.title}>LeadFlow Admin</h1>
          <p style={styles.text}>Enter the admin password to open your dashboard.</p>

          <input
            type="password"
            style={styles.input}
            value={password}
            onChange={event => setPassword(event.target.value)}
            placeholder="Admin password"
            autoComplete="current-password"
            autoFocus
          />

          {error && <p style={styles.error}>{error}</p>}

          <button
            type="submit"
            style={styles.button}
            disabled={busy || !password}
          >
            {busy ? 'Checking…' : 'Log in'}
          </button>
        </form>
      </div>
    )
  }

  return (
    <>
      {children}
      <button type="button" style={styles.logout} onClick={handleLogout}>
        Log out
      </button>
    </>
  )
}

export default AdminGate

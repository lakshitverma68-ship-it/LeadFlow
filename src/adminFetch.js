// Adds the admin password to every request that goes to the LeadFlow API.
// Import this file once (AdminGate.jsx does it) and all existing fetch()
// calls in the dashboard keep working without any other change.

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const KEY_NAME = 'leadflow-admin-key'

export function getAdminKey() {
  try {
    return localStorage.getItem(KEY_NAME) || ''
  } catch {
    return ''
  }
}

export function setAdminKey(value) {
  try {
    localStorage.setItem(KEY_NAME, value)
  } catch {
    // Storage blocked: the login only lasts until the page is closed.
  }
}

export function clearAdminKey() {
  try {
    localStorage.removeItem(KEY_NAME)
  } catch {
    // Nothing to clear.
  }
}

const originalFetch = window.fetch.bind(window)

window.fetch = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : input?.url || ''
  const isApiCall = url.startsWith(`${API_BASE}/api/`)

  if (!isApiCall) {
    return originalFetch(input, init)
  }

  const headers = new Headers(
    init.headers || (typeof input !== 'string' ? input.headers : undefined)
  )

  const key = getAdminKey()
  if (key && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${key}`)
  }

  const response = await originalFetch(input, { ...init, headers })

  // The saved password is wrong or was changed: go back to the login screen.
  if (response.status === 401 && !url.endsWith('/api/admin/login')) {
    clearAdminKey()
    window.location.reload()
  }

  return response
}
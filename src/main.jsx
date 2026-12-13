import './App.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AdminGate from './AdminGate.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AdminGate>
      <App />
    </AdminGate>
  </StrictMode>,
)
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './mock'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'

// Register Service Worker
if (import.meta.env.PROD) {
  registerSW({
    onNeedRefresh() {
      if (confirm('New content available. Reload to update?')) {
        window.location.reload()
      }
    },
    onOfflineReady() {
      console.log('App ready to work offline')
    },
  })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)

import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'

// Lazy load the main App component to reduce initial bundle size
const App = React.lazy(() => import('./App'))

// Lightweight loading component
const LoadingFallback = () => (
  <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 dark:border-primary-400"></div>
      <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">Loading HRMS...</p>
    </div>
  </div>
)

// Register Service Worker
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

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <React.Suspense fallback={<LoadingFallback />}>
        <App />
      </React.Suspense>
    </BrowserRouter>
  </React.StrictMode>
)

import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import Evaluate from './pages/Evaluate'
import Dashboard from './pages/Dashboard'
import Datasets from './pages/Datasets'
import History from './pages/History'
import ResponsibleAI from './pages/ResponsibleAI'
import About from './pages/About'
import { api } from './api/client'

function ServerWarmup() {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-yellow-900/90 border border-yellow-700 text-yellow-200 text-xs px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
      <span className="animate-spin">⏳</span>
      Server warming up, loading AI models...
    </div>
  )
}

function Footer() {
  return (
    <footer className="border-t border-gray-800 mt-16 py-4 text-center text-xs text-gray-600">
      Running on CRCE ML Server — NVIDIA Tesla V100 — All inference local — MongoDB connected
    </footer>
  )
}

export default function App() {
  const [serverReady, setServerReady] = useState(false)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    let interval
    async function poll() {
      try {
        const health = await api.health()
        if (health.status === 'ready') {
          setServerReady(true)
          clearInterval(interval)
        }
      } catch {
        // backend not up yet
      } finally {
        setChecked(true)
      }
    }
    poll()
    interval = setInterval(poll, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col" style={{ background: '#0f1117' }}>
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Evaluate serverReady={serverReady} />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/datasets" element={<Datasets />} />
            <Route path="/history" element={<History />} />
            <Route path="/responsible" element={<ResponsibleAI />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
        <Footer />
        {checked && !serverReady && <ServerWarmup />}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: { background: '#1a1d27', color: '#e2e8f0', border: '1px solid #374151' },
          }}
        />
      </div>
    </BrowserRouter>
  )
}

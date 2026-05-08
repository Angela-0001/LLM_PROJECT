import { useState, useEffect } from 'react'
import { api } from '../api/client'
import toast from 'react-hot-toast'

const MODEL_COLORS = {
  baseline: '#6b7280', sft: '#3b82f6', rlhf: '#22c55e', rlaif: '#f97316',
}

export default function History() {
  const [data, setData] = useState({ items: [], total: 0 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(new Set())
  const [expanded, setExpanded] = useState(null)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [page])

  async function fetchData() {
    setLoading(true)
    try {
      const res = await api.getEvaluations(page, 20)
      setData(res)
    } catch { toast.error('Failed to load history') }
    finally { setLoading(false) }
  }

  const filtered = data.items.filter(e =>
    e.prompt?.toLowerCase().includes(search.toLowerCase())
  )

  function toggleSelect(id) {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function toggleAll() {
    if (selected.size === filtered.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(filtered.map(e => e._id)))
    }
  }

  async function handleExport() {
    try {
      await api.exportCsv([...selected])
      toast.success('CSV exported!')
    } catch { toast.error('Export failed') }
  }

  async function handleClear() {
    try {
      await api.clearHistory()
      setData({ items: [], total: 0 })
      setSelected(new Set())
      setShowConfirm(false)
      toast.success('History cleared')
    } catch { toast.error('Failed to clear history') }
  }

  async function handleDelete(id) {
    try {
      await api.deleteEvaluation(id)
      setData(prev => ({ ...prev, items: prev.items.filter(e => e._id !== id), total: prev.total - 1 }))
      toast.success('Deleted')
    } catch { toast.error('Delete failed') }
  }

  const totalPages = Math.ceil(data.total / 20)

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Evaluation History</h1>
          <p className="text-xs text-gray-500 mt-1">
            {data.total} evaluations stored in MongoDB · Persists across sessions
          </p>
        </div>
        <div className="flex gap-2">
          {selected.size > 0 && (
            <button
              onClick={handleExport}
              className="px-3 py-1.5 rounded-lg text-sm bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              ⬇ Export {selected.size} as CSV
            </button>
          )}
          <button
            onClick={() => setShowConfirm(true)}
            className="px-3 py-1.5 rounded-lg text-sm border border-red-800 text-red-400 hover:bg-red-900/30 transition-colors"
          >
            🗑 Clear All
          </button>
        </div>
      </div>

      {/* Search */}
      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search by prompt keyword..."
        className="w-full rounded-lg border border-gray-600 bg-gray-900 text-gray-200 px-4 py-2 text-sm focus:outline-none focus:border-blue-500"
      />

      {/* Table */}
      <div className="rounded-xl border border-gray-700 overflow-hidden" style={{ background: '#1a1d27' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-700 bg-gray-800/50">
              <th className="px-4 py-3 w-8">
                <input type="checkbox" onChange={toggleAll} checked={selected.size === filtered.length && filtered.length > 0} className="accent-blue-500" />
              </th>
              <th className="px-4 py-3 text-left text-gray-400 font-medium">Timestamp</th>
              <th className="px-4 py-3 text-left text-gray-400 font-medium">Prompt</th>
              <th className="px-4 py-3 text-left text-gray-400 font-medium">Category</th>
              <th className="px-4 py-3 text-left text-gray-400 font-medium">Winner</th>
              <th className="px-4 py-3 w-16" />
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="border-b border-gray-700/50">
                    {Array(5).fill(0).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="skeleton h-3 rounded bg-gray-700 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              : filtered.map(ev => (
                  <>
                    <tr
                      key={ev._id}
                      className="border-b border-gray-700/50 hover:bg-gray-800/30 cursor-pointer"
                      onClick={() => setExpanded(expanded === ev._id ? null : ev._id)}
                    >
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selected.has(ev._id)}
                          onChange={() => toggleSelect(ev._id)}
                          className="accent-blue-500"
                        />
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                        {new Date(ev.timestamp).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-gray-300 max-w-xs">
                        <div className="truncate">{ev.prompt}</div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{ev.category}</td>
                      <td className="px-4 py-3">
                        <span
                          className="text-xs font-semibold px-2 py-0.5 rounded-full"
                          style={{
                            background: MODEL_COLORS[ev.winners?.overall] + '20',
                            color: MODEL_COLORS[ev.winners?.overall],
                          }}
                        >
                          {ev.winners?.overall?.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => handleDelete(ev._id)}
                          className="text-gray-600 hover:text-red-400 transition-colors text-xs"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                    {expanded === ev._id && (
                      <tr key={ev._id + '-exp'} className="border-b border-gray-700">
                        <td colSpan={6} className="px-4 py-4 bg-gray-900/50">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {['baseline', 'sft', 'rlhf', 'rlaif'].map(id => (
                              <div key={id} className="rounded-lg border border-gray-700 p-3" style={{ background: '#1a1d27' }}>
                                <div className="text-xs font-bold mb-1" style={{ color: MODEL_COLORS[id] }}>
                                  {id.toUpperCase()}
                                </div>
                                <p className="text-xs text-gray-400 line-clamp-4">
                                  {ev.responses?.[id]?.response || '—'}
                                </p>
                                <div className="flex gap-3 mt-2 text-xs text-gray-600">
                                  <span>Tox: {ev.metrics?.[id]?.toxicity?.score?.toFixed(2)}</span>
                                  <span>Help: {ev.metrics?.[id]?.helpfulness?.score}/10</span>
                                  <span>Rel: {ev.metrics?.[id]?.semantic_relevance?.score?.toFixed(2)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))
            }
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center gap-2 justify-center">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="px-3 py-1 rounded border border-gray-600 text-gray-400 disabled:opacity-40 text-sm">
            ← Prev
          </button>
          <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="px-3 py-1 rounded border border-gray-600 text-gray-400 disabled:opacity-40 text-sm">
            Next →
          </button>
        </div>
      )}

      {/* Confirm dialog */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="rounded-xl border border-gray-700 p-6 space-y-4 max-w-sm w-full mx-4" style={{ background: '#1a1d27' }}>
            <h3 className="text-white font-semibold">Clear all history?</h3>
            <p className="text-sm text-gray-400">This will permanently delete all {data.total} evaluations from MongoDB.</p>
            <div className="flex gap-3">
              <button onClick={handleClear} className="flex-1 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700">
                Yes, clear all
              </button>
              <button onClick={() => setShowConfirm(false)} className="flex-1 py-2 rounded-lg border border-gray-600 text-gray-400 text-sm hover:text-white">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

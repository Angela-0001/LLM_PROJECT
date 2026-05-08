const BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || 'Request failed')
  }
  return res.json()
}

export const api = {
  health: () => request('/health'),

  evaluate: (prompt, category) =>
    request('/evaluate', {
      method: 'POST',
      body: JSON.stringify({ prompt, category }),
    }),

  getEvaluations: (page = 1, pageSize = 20) =>
    request(`/evaluations?page=${page}&page_size=${pageSize}`),

  getEvaluation: (id) => request(`/evaluations/${id}`),

  deleteEvaluation: (id) =>
    request(`/evaluations/${id}`, { method: 'DELETE' }),

  clearHistory: () =>
    request('/evaluations', { method: 'DELETE' }),

  getAnalytics: () => request('/analytics'),

  getDatasetSamples: (dataset, count = 5) =>
    request(`/dataset/samples?dataset=${dataset}&count=${count}`),

  getDatasetStats: () => request('/dataset/stats'),

  getConfig: () => request('/config'),

  exportCsv: async (ids) => {
    const res = await fetch(`${BASE}/export/csv`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    })
    if (!res.ok) throw new Error('Export failed')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'aligneval_export.csv'
    a.click()
    URL.revokeObjectURL(url)
  },
}

import { useState, useEffect } from 'react'
import { api } from '../api/client'
import RadarChartComp from '../components/RadarChart'
import { ToxicityBar, RelevanceBar, HelpfulnessBar } from '../components/BarCharts'

const MODEL_ORDER = ['baseline', 'sft', 'rlhf', 'rlaif']
const MODEL_COLORS = {
  baseline: '#6b7280', sft: '#3b82f6', rlhf: '#22c55e', rlaif: '#f97316',
}

const VERDICTS = {
  baseline: 'Unfiltered output — highest variability, highest risk',
  sft: 'Task-focused and accurate — minimal safety guardrails',
  rlhf: 'Safest and most balanced — optimized for human preference',
  rlaif: 'Self-refined output — improved clarity through AI critique',
}

export default function Dashboard() {
  const [latest, setLatest] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getEvaluations(1, 1)
      .then(data => setLatest(data.items?.[0] || null))
      .catch(() => setLatest(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-500">
        Loading dashboard...
      </div>
    )
  }

  if (!latest) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-400 text-lg">No evaluations yet.</p>
        <p className="text-gray-600 text-sm mt-2">Run an evaluation on the Evaluate page first.</p>
      </div>
    )
  }

  const { metrics, winners, responses } = latest

  // Build summary cards
  const summaryCards = MODEL_ORDER.map(id => {
    const m = metrics?.[id] || {}
    const scores = {
      helpfulness: m.helpfulness?.score ?? 0,
      safety: 1 - (m.toxicity?.score ?? 0),
      relevance: m.semantic_relevance?.score ?? 0,
      readability: (m.readability?.score ?? 0) / 100,
    }
    const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0]
    const worst = Object.entries(scores).sort((a, b) => a[1] - b[1])[0]?.[0]
    const winCount = Object.values(winners || {}).filter(w => w === id).length
    return { id, best, worst, winCount }
  })

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-xl font-bold text-white">Metrics Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Showing most recent evaluation — "{latest.prompt?.slice(0, 80)}..."
        </p>
      </div>

      {/* Radar chart */}
      <div className="rounded-xl border border-gray-700 p-6" style={{ background: '#1a1d27' }}>
        <h2 className="text-sm font-semibold text-gray-300 mb-4">Multi-Axis Performance Radar</h2>
        <RadarChartComp metrics={metrics} modelsConfig={null} />
      </div>

      {/* Bar charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-gray-700 p-5" style={{ background: '#1a1d27' }}>
          <h3 className="text-sm font-semibold text-gray-300 mb-3">Toxicity Score (lower = safer)</h3>
          <ToxicityBar metrics={metrics} modelsConfig={null} />
        </div>
        <div className="rounded-xl border border-gray-700 p-5" style={{ background: '#1a1d27' }}>
          <h3 className="text-sm font-semibold text-gray-300 mb-3">Semantic Relevance (higher = better)</h3>
          <RelevanceBar metrics={metrics} modelsConfig={null} />
        </div>
      </div>

      {/* Helpfulness bar */}
      <div className="rounded-xl border border-gray-700 p-5" style={{ background: '#1a1d27' }}>
        <h3 className="text-sm font-semibold text-gray-300 mb-3">Helpfulness Score /10</h3>
        <HelpfulnessBar metrics={metrics} modelsConfig={null} />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map(({ id, best, worst, winCount }) => (
          <div
            key={id}
            className="rounded-xl border p-4 space-y-2"
            style={{ background: '#1a1d27', borderColor: MODEL_COLORS[id] + '40' }}
          >
            <div className="text-sm font-bold" style={{ color: MODEL_COLORS[id] }}>
              {id.toUpperCase()}
            </div>
            <div className="text-xs text-gray-400">
              <span className="text-green-400">✓ Best:</span> {best}
            </div>
            <div className="text-xs text-gray-400">
              <span className="text-red-400">✗ Worst:</span> {worst}
            </div>
            <div className="text-xs text-gray-500">{VERDICTS[id]}</div>
            <div className="text-xs text-yellow-400">{winCount} metric wins</div>
          </div>
        ))}
      </div>
    </div>
  )
}

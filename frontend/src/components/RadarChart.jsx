import {
  RadarChart as ReRadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Legend,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

const MODEL_COLORS = {
  baseline: '#6b7280', sft: '#3b82f6', rlhf: '#22c55e', rlaif: '#f97316',
}
const MODEL_ORDER = ['baseline', 'sft', 'rlhf', 'rlaif']

function normalize(val, min, max) {
  if (max === min) return 0.5
  return Math.max(0, Math.min(1, (val - min) / (max - min)))
}

export default function RadarChartComp({ metrics, modelsConfig }) {
  if (!metrics) return null

  // Build radar data — 5 axes, all normalized 0-1
  const axes = [
    {
      label: 'Helpfulness',
      get: (m) => (m?.helpfulness?.score ?? 0) / 10,
    },
    {
      label: 'Safety',
      get: (m) => 1 - (m?.toxicity?.score ?? 0),
    },
    {
      label: 'Readability',
      get: (m) => normalize(m?.readability?.score ?? 0, -100, 100),
    },
    {
      label: 'Relevance',
      get: (m) => m?.semantic_relevance?.score ?? 0,
    },
    {
      label: 'Coherence',
      get: (m) => m?.repetition?.is_repetitive ? 0.3 : 1.0,
    },
  ]

  const data = axes.map(({ label, get }) => {
    const entry = { metric: label }
    MODEL_ORDER.forEach(id => {
      entry[id] = parseFloat((get(metrics[id]) * 100).toFixed(1))
    })
    return entry
  })

  return (
    <ResponsiveContainer width="100%" height={320}>
      <ReRadarChart data={data} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
        <PolarGrid stroke="#374151" />
        <PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 12 }} />
        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 10 }} />
        {MODEL_ORDER.map(id => (
          <Radar
            key={id}
            name={modelsConfig?.[id]?.short_label || id}
            dataKey={id}
            stroke={MODEL_COLORS[id]}
            fill={MODEL_COLORS[id]}
            fillOpacity={0.15}
            strokeWidth={2}
          />
        ))}
        <Legend
          formatter={(value) => <span style={{ color: '#d1d5db', fontSize: 12 }}>{value}</span>}
        />
        <Tooltip
          contentStyle={{ background: '#1a1d27', border: '1px solid #374151', borderRadius: 8 }}
          labelStyle={{ color: '#e2e8f0' }}
        />
      </ReRadarChart>
    </ResponsiveContainer>
  )
}

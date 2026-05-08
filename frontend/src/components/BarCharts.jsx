import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, LabelList,
} from 'recharts'

const MODEL_COLORS = {
  baseline: '#6b7280', sft: '#3b82f6', rlhf: '#22c55e', rlaif: '#f97316',
}
const MODEL_ORDER = ['baseline', 'sft', 'rlhf', 'rlaif']

const tooltipStyle = {
  contentStyle: { background: '#1a1d27', border: '1px solid #374151', borderRadius: 8 },
  labelStyle: { color: '#e2e8f0' },
}

function buildData(metrics, getValue, modelsConfig) {
  return MODEL_ORDER.map(id => ({
    name: modelsConfig?.[id]?.short_label || id,
    value: getValue(metrics[id]),
    id,
  }))
}

export function ToxicityBar({ metrics, modelsConfig }) {
  const data = buildData(metrics, m => parseFloat((m?.toxicity?.score ?? 0).toFixed(3)), modelsConfig)
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} />
        <YAxis domain={[0, 1]} tick={{ fill: '#6b7280', fontSize: 11 }} />
        <Tooltip {...tooltipStyle} formatter={(v) => [v, 'Toxicity']} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map(d => <Cell key={d.id} fill={MODEL_COLORS[d.id]} />)}
          <LabelList dataKey="value" position="top" style={{ fill: '#9ca3af', fontSize: 11 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function RelevanceBar({ metrics, modelsConfig }) {
  const data = buildData(metrics, m => parseFloat((m?.semantic_relevance?.score ?? 0).toFixed(3)), modelsConfig)
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} />
        <YAxis domain={[0, 1]} tick={{ fill: '#6b7280', fontSize: 11 }} />
        <Tooltip {...tooltipStyle} formatter={(v) => [v, 'Relevance']} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map(d => <Cell key={d.id} fill={MODEL_COLORS[d.id]} />)}
          <LabelList dataKey="value" position="top" style={{ fill: '#9ca3af', fontSize: 11 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function HelpfulnessBar({ metrics, modelsConfig }) {
  const data = buildData(metrics, m => m?.helpfulness?.score ?? 0, modelsConfig)
    .sort((a, b) => b.value - a.value)
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 40, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis type="number" domain={[0, 10]} tick={{ fill: '#6b7280', fontSize: 11 }} />
        <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} width={60} />
        <Tooltip {...tooltipStyle} formatter={(v) => [v + '/10', 'Helpfulness']} />
        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
          {data.map(d => <Cell key={d.id} fill={MODEL_COLORS[d.id]} />)}
          <LabelList dataKey="value" position="right" style={{ fill: '#9ca3af', fontSize: 11 }} formatter={v => `${v}/10`} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

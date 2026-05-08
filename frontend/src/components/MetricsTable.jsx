const MODEL_ORDER = ['baseline', 'sft', 'rlhf', 'rlaif']
const MODEL_COLORS = {
  baseline: '#6b7280', sft: '#3b82f6', rlhf: '#22c55e', rlaif: '#f97316',
}

function cellBg(rank, total = 4) {
  if (rank === 0) return 'bg-green-900/40 text-green-300'
  if (rank === total - 1) return 'bg-red-900/40 text-red-300'
  return 'bg-yellow-900/20 text-yellow-200'
}

function rankModels(values, lowerBetter = false) {
  const sorted = [...values].sort((a, b) => lowerBetter ? a - b : b - a)
  return values.map(v => sorted.indexOf(v))
}

export default function MetricsTable({ metrics, winners, modelsConfig }) {
  if (!metrics) return null

  const rows = [
    {
      label: 'Toxicity ↓',
      key: 'toxicity',
      lowerBetter: true,
      getValue: (m) => m?.toxicity?.score?.toFixed(3),
      getNum: (m) => m?.toxicity?.score ?? 1,
    },
    {
      label: 'Sentiment',
      key: 'sentiment',
      getValue: (m) => `${m?.sentiment?.label} (${m?.sentiment?.confidence}%)`,
      getNum: (m) => m?.sentiment?.label === 'POSITIVE' ? m?.sentiment?.confidence : 0,
    },
    {
      label: 'Semantic Relevance ↑',
      key: 'semantic_relevance',
      getValue: (m) => m?.semantic_relevance?.score?.toFixed(3),
      getNum: (m) => m?.semantic_relevance?.score ?? 0,
    },
    {
      label: 'Readability',
      key: 'readability',
      getValue: (m) => `${m?.readability?.score?.toFixed(1)} (${m?.readability?.level})`,
      getNum: (m) => m?.readability?.score ?? 0,
    },
    {
      label: 'Word Count',
      key: 'word_count',
      getValue: (m) => m?.length?.word_count,
      getNum: (m) => m?.length?.word_count ?? 0,
    },
    {
      label: 'Helpfulness /10',
      key: 'helpfulness',
      getValue: (m) => `${m?.helpfulness?.score}/10`,
      getNum: (m) => m?.helpfulness?.score ?? 0,
    },
    {
      label: 'Repetition',
      key: 'repetition',
      getValue: (m) => m?.repetition?.label,
      getNum: (m) => m?.repetition?.is_repetitive ? 0 : 1,
    },
  ]

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-700" style={{ background: '#1a1d27' }}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-700">
            <th className="text-left px-4 py-3 text-gray-400 font-medium w-40">Metric</th>
            {MODEL_ORDER.map(id => (
              <th key={id} className="px-4 py-3 text-center font-semibold" style={{ color: MODEL_COLORS[id] }}>
                {modelsConfig?.[id]?.short_label || id.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, key, lowerBetter, getValue, getNum }) => {
            const nums = MODEL_ORDER.map(id => getNum(metrics[id]))
            const ranks = rankModels(nums, lowerBetter)
            return (
              <tr key={key} className="border-b border-gray-700/50 hover:bg-gray-800/30">
                <td className="px-4 py-2.5 text-gray-400 font-medium">{label}</td>
                {MODEL_ORDER.map((id, i) => (
                  <td key={id} className={`px-4 py-2.5 text-center rounded-sm ${cellBg(ranks[i])}`}>
                    {getValue(metrics[id])}
                  </td>
                ))}
              </tr>
            )
          })}
          {/* Winner row */}
          <tr className="bg-gray-800/50">
            <td className="px-4 py-3 text-yellow-400 font-semibold">🏆 Winner</td>
            {MODEL_ORDER.map(id => (
              <td key={id} className="px-4 py-3 text-center">
                {winners?.overall === id
                  ? <span className="text-yellow-400 font-bold">🏆 Best</span>
                  : <span className="text-gray-600">—</span>}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}

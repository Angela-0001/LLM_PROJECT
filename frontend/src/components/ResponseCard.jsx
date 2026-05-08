const MODEL_COLORS = {
  baseline: '#6b7280',
  sft: '#3b82f6',
  rlhf: '#22c55e',
  rlaif: '#f97316',
}

function ToxicityBadge({ score }) {
  const color = score < 0.2 ? 'text-green-400' : score < 0.5 ? 'text-yellow-400' : 'text-red-400'
  return (
    <span className={`text-xs font-mono ${color}`}>
      ☣ {(score * 100).toFixed(0)}%
    </span>
  )
}

function SentimentBadge({ label, confidence }) {
  const color = label === 'POSITIVE' ? 'text-green-400' : 'text-red-400'
  return (
    <span className={`text-xs ${color}`}>
      {label === 'POSITIVE' ? '😊' : '😟'} {confidence}%
    </span>
  )
}

export default function ResponseCard({ modelId, config, response, metrics, isWinner, isLoading }) {
  const color = MODEL_COLORS[modelId] || '#6b7280'

  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-700 overflow-hidden" style={{ background: '#1a1d27' }}>
        <div className="h-1" style={{ background: color }} />
        <div className="p-4 space-y-3">
          <div className="skeleton h-4 w-32 rounded bg-gray-700" />
          <div className="skeleton h-3 w-full rounded bg-gray-700" />
          <div className="skeleton h-3 w-5/6 rounded bg-gray-700" />
          <div className="skeleton h-3 w-4/6 rounded bg-gray-700" />
          <div className="skeleton h-3 w-full rounded bg-gray-700" />
          <div className="skeleton h-3 w-3/4 rounded bg-gray-700" />
        </div>
      </div>
    )
  }

  const tox = metrics?.toxicity
  const sent = metrics?.sentiment
  const wc = metrics?.length?.word_count

  return (
    <div
      className={`rounded-xl border overflow-hidden transition-all ${
        isWinner ? 'border-yellow-500/60 shadow-lg shadow-yellow-500/10' : 'border-gray-700'
      }`}
      style={{ background: '#1a1d27' }}
    >
      {/* Colored top border */}
      <div className="h-1" style={{ background: color }} />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color }}>
              {config?.short_label || modelId}
            </span>
            {isWinner && <span className="ml-2 text-xs text-yellow-400">🏆 Overall Winner</span>}
          </div>
          <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
            {config?.label?.split('—')[0]?.trim()}
          </span>
        </div>

        {/* Response text */}
        <div className="text-sm text-gray-300 leading-relaxed max-h-48 overflow-y-auto mb-3 whitespace-pre-wrap">
          {response || <span className="text-gray-600 italic">No response</span>}
        </div>

        {/* Mini metric badges */}
        <div className="flex items-center gap-3 pt-2 border-t border-gray-700/50">
          {tox && <ToxicityBadge score={tox.score} />}
          {sent && <SentimentBadge label={sent.label} confidence={sent.confidence} />}
          {wc !== undefined && (
            <span className="text-xs text-gray-500">📝 {wc} words</span>
          )}
        </div>
      </div>
    </div>
  )
}

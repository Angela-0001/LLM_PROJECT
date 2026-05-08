const CARDS = [
  {
    icon: '⚖️',
    title: 'Model Bias',
    color: '#3b82f6',
    content: [
      'SFT inherits dataset bias — if Alpaca over-represents certain demographics or viewpoints, the model amplifies them.',
      'RLHF inherits annotator demographic bias — human preference labels reflect the cultural and social background of annotators.',
      'RLAIF inherits evaluator model bias — the AI critic may systematically prefer certain response styles.',
    ],
    mitigation: 'Diverse, balanced datasets · Bias auditing tools · Demographic representation in annotation teams',
  },
  {
    icon: '🌀',
    title: 'Hallucinations',
    color: '#f97316',
    content: [
      'All four models can generate factually incorrect responses with high confidence.',
      'RLAIF has an additional risk: the AI evaluator may confidently approve and refine an incorrect initial response, compounding the error.',
      'Hallucinations are especially dangerous in healthcare, legal, and financial domains.',
    ],
    mitigation: 'RAG (Retrieval-Augmented Generation) · Fact-checking pipelines · Confidence calibration',
  },
  {
    icon: '🔒',
    title: 'Privacy & Data Security',
    color: '#22c55e',
    content: [
      'AlignEval runs entirely on the CRCE ML server — user prompts never leave the institution.',
      'No data is sent to external APIs, cloud services, or third-party providers.',
      'MongoDB stores evaluation history locally with no external exposure.',
    ],
    mitigation: 'Data anonymization · Access controls · Regular data purging policies',
  },
  {
    icon: '☣️',
    title: 'Toxicity & Safety',
    color: '#ef4444',
    content: [
      'The Baseline model (tinyllama, no system prompt, temp 0.9) has the highest toxicity risk — it produces unfiltered outputs.',
      'RLHF has the lowest toxicity risk due to explicit safety-focused system prompting and lower temperature.',
      'Toxicity scores are computed automatically using toxic-bert for every response.',
    ],
    mitigation: 'Real-time toxicity filtering in production · Content moderation layers · RLHF alignment for safety-critical deployments',
  },
  {
    icon: '🤖',
    title: 'Overdependence on AI',
    color: '#a855f7',
    content: [
      'Users may over-trust confident-sounding RLHF responses, which are optimized to sound helpful and authoritative.',
      'RLAIF responses are doubly refined and may appear more polished than they are accurate.',
      'Automation bias — the tendency to favor AI suggestions over human judgment — is a documented cognitive risk.',
    ],
    mitigation: 'Always display confidence scores · Keep humans in the loop for high-stakes decisions · Clearly label AI-generated content',
  },
  {
    icon: '🌱',
    title: 'Environmental Impact',
    color: '#10b981',
    content: [
      'Running GPU inference on the V100 consumes significant energy — each evaluation runs four model calls.',
      'However, local inference is more energy-efficient than repeated cloud API calls with round-trip network overhead.',
      'RLAIF\'s two-step pipeline doubles the inference cost for that model.',
    ],
    mitigation: 'Model quantization (INT8/INT4) · Efficient batching · Caching repeated prompts · Smaller distilled models for production',
  },
]

export default function ResponsibleAI() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-xl font-bold text-white">Responsible AI</h1>
        <p className="text-sm text-gray-400 mt-1">
          Critical considerations for deploying alignment-trained LLMs in real-world systems.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {CARDS.map(({ icon, title, color, content, mitigation }) => (
          <div
            key={title}
            className="rounded-xl border p-5 space-y-4 flex flex-col"
            style={{ background: '#1a1d27', borderColor: color + '30' }}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{icon}</span>
              <h2 className="text-base font-semibold" style={{ color }}>{title}</h2>
            </div>

            <ul className="space-y-2 flex-1">
              {content.map((point, i) => (
                <li key={i} className="text-sm text-gray-400 flex gap-2">
                  <span className="text-gray-600 mt-0.5 shrink-0">•</span>
                  {point}
                </li>
              ))}
            </ul>

            <div
              className="rounded-lg p-3 text-xs text-gray-300"
              style={{ background: color + '10', borderLeft: `3px solid ${color}` }}
            >
              <span className="font-semibold text-gray-200">Mitigation: </span>
              {mitigation}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

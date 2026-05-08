const COMPARISON_ROWS = [
  { label: 'Feedback Source', sft: 'Human-labeled data', rlhf: 'Human preference pairs', rlaif: 'AI model feedback' },
  { label: 'Cost', sft: 'Low', rlhf: 'High (human annotators)', rlaif: 'Medium (AI inference)' },
  { label: 'Scalability', sft: 'High', rlhf: 'Low', rlaif: 'High' },
  { label: 'Human Involvement', sft: 'Data labeling only', rlhf: 'Continuous preference labeling', rlaif: 'Minimal' },
  { label: 'Alignment Quality', sft: 'Moderate', rlhf: 'High', rlaif: 'High (improving)' },
  { label: 'Bias Risk', sft: 'Dataset bias', rlhf: 'Annotator bias', rlaif: 'Evaluator model bias' },
  { label: 'Training Complexity', sft: 'Low', rlhf: 'High (reward model + PPO)', rlaif: 'Medium' },
]

const TECH_STACK = [
  { cat: 'Frontend', items: 'React 18, Vite, TailwindCSS, Recharts, React Router, React Hot Toast' },
  { cat: 'Backend', items: 'FastAPI, Python 3.11, Uvicorn, asyncio, httpx' },
  { cat: 'LLM Inference', items: 'Ollama (tinyllama, llama3, gemma2) — local HTTP API' },
  { cat: 'NLP Models', items: 'toxic-bert, distilbert-sst2, all-MiniLM-L6-v2, textstat' },
  { cat: 'Datasets', items: 'Stanford Alpaca, Anthropic HH-RLHF, Databricks Dolly-15k' },
  { cat: 'Database', items: 'MongoDB Community Edition — local, no auth' },
  { cat: 'Infrastructure', items: 'CRCE ML Server — NVIDIA Tesla V100 32GB, 32-core Xeon, 36TB' },
]

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">

      {/* Section 1 — Research Objective */}
      <div className="space-y-4">
        <blockquote
          className="rounded-xl border-l-4 border-blue-500 pl-5 py-4 pr-4 text-gray-300 text-sm leading-relaxed italic"
          style={{ background: '#1a1d27' }}
        >
          "To evaluate and compare whether RLHF-aligned and RLAIF-aligned LLMs produce measurably safer, more helpful, and more coherent responses compared to SFT-aligned and unaligned baseline models across diverse prompt categories, using automated NLP evaluation metrics running entirely on local GPU infrastructure."
        </blockquote>
        <div className="rounded-xl border border-gray-700 p-5 text-sm text-gray-400 leading-relaxed" style={{ background: '#1a1d27' }}>
          <span className="text-white font-semibold">Problem Statement: </span>
          Organizations deploying LLMs in high-stakes domains like education, healthcare, and customer service have no accessible, interactive tool to compare alignment strategies side by side on real prompts with real quantitative NLP metrics. AlignEval solves this gap with a full-stack evaluation platform running entirely on local infrastructure.
        </div>
      </div>

      {/* Section 2 — Architecture Diagram */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-white">System Architecture</h2>
        <div className="rounded-xl border border-gray-700 p-6" style={{ background: '#1a1d27' }}>
          <svg viewBox="0 0 800 340" className="w-full" style={{ maxHeight: 340 }}>
            {/* User */}
            <rect x="20" y="140" width="100" height="50" rx="8" fill="#1e3a5f" stroke="#3b82f6" strokeWidth="1.5"/>
            <text x="70" y="162" textAnchor="middle" fill="#93c5fd" fontSize="11" fontWeight="bold">User</text>
            <text x="70" y="178" textAnchor="middle" fill="#60a5fa" fontSize="10">Input</text>

            {/* Arrow */}
            <line x1="120" y1="165" x2="155" y2="165" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrow)"/>

            {/* React Frontend */}
            <rect x="155" y="130" width="110" height="70" rx="8" fill="#1e3a5f" stroke="#3b82f6" strokeWidth="1.5"/>
            <text x="210" y="155" textAnchor="middle" fill="#93c5fd" fontSize="11" fontWeight="bold">React</text>
            <text x="210" y="170" textAnchor="middle" fill="#60a5fa" fontSize="10">Frontend</text>
            <text x="210" y="185" textAnchor="middle" fill="#4b5563" fontSize="9">localhost:5173</text>

            {/* Arrow */}
            <line x1="265" y1="165" x2="300" y2="165" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrow)"/>

            {/* FastAPI */}
            <rect x="300" y="130" width="110" height="70" rx="8" fill="#1a2e1a" stroke="#22c55e" strokeWidth="1.5"/>
            <text x="355" y="155" textAnchor="middle" fill="#86efac" fontSize="11" fontWeight="bold">FastAPI</text>
            <text x="355" y="170" textAnchor="middle" fill="#4ade80" fontSize="10">Backend</text>
            <text x="355" y="185" textAnchor="middle" fill="#4b5563" fontSize="9">localhost:8000</text>

            {/* Arrow to Ollama */}
            <line x1="410" y1="165" x2="445" y2="165" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrow)"/>

            {/* Ollama */}
            <rect x="445" y="100" width="120" height="130" rx="8" fill="#2d1a0e" stroke="#f97316" strokeWidth="1.5"/>
            <text x="505" y="125" textAnchor="middle" fill="#fb923c" fontSize="11" fontWeight="bold">Ollama</text>
            <text x="505" y="142" textAnchor="middle" fill="#9ca3af" fontSize="9">tinyllama (Baseline)</text>
            <text x="505" y="157" textAnchor="middle" fill="#9ca3af" fontSize="9">llama3 (SFT)</text>
            <text x="505" y="172" textAnchor="middle" fill="#9ca3af" fontSize="9">llama3 (RLHF)</text>
            <text x="505" y="187" textAnchor="middle" fill="#9ca3af" fontSize="9">gemma2 (RLAIF)</text>
            <text x="505" y="205" textAnchor="middle" fill="#4b5563" fontSize="9">localhost:11434</text>

            {/* NLP Metrics */}
            <rect x="300" y="240" width="110" height="60" rx="8" fill="#1a1a2e" stroke="#a855f7" strokeWidth="1.5"/>
            <text x="355" y="263" textAnchor="middle" fill="#c084fc" fontSize="11" fontWeight="bold">NLP Metrics</text>
            <text x="355" y="278" textAnchor="middle" fill="#a78bfa" fontSize="9">toxic-bert · sst2</text>
            <text x="355" y="291" textAnchor="middle" fill="#a78bfa" fontSize="9">MiniLM · textstat</text>

            {/* MongoDB */}
            <rect x="155" y="240" width="110" height="60" rx="8" fill="#1a2e1a" stroke="#22c55e" strokeWidth="1.5"/>
            <text x="210" y="263" textAnchor="middle" fill="#86efac" fontSize="11" fontWeight="bold">MongoDB</text>
            <text x="210" y="278" textAnchor="middle" fill="#4ade80" fontSize="9">evaluations</text>
            <text x="210" y="291" textAnchor="middle" fill="#4ade80" fontSize="9">analytics · stats</text>

            {/* Datasets */}
            <rect x="445" y="260" width="120" height="50" rx="8" fill="#1e1a2e" stroke="#6b7280" strokeWidth="1.5"/>
            <text x="505" y="282" textAnchor="middle" fill="#9ca3af" fontSize="11" fontWeight="bold">Datasets</text>
            <text x="505" y="297" textAnchor="middle" fill="#6b7280" fontSize="9">Alpaca · HH-RLHF · Dolly</text>

            {/* Connecting lines */}
            <line x1="355" y1="200" x2="355" y2="240" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrow)"/>
            <line x1="300" y1="270" x2="265" y2="270" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrow)"/>
            <line x1="210" y1="240" x2="210" y2="200" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrow)"/>
            <line x1="445" y1="285" x2="415" y2="285" stroke="#374151" strokeWidth="1" strokeDasharray="4"/>

            {/* Arrow marker */}
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#374151"/>
              </marker>
            </defs>

            {/* Labels */}
            <text x="400" y="20" textAnchor="middle" fill="#6b7280" fontSize="12" fontWeight="bold">AlignEval System Architecture</text>
            <text x="400" y="38" textAnchor="middle" fill="#4b5563" fontSize="10">All components run locally on CRCE ML Server</text>
          </svg>
        </div>
      </div>

      {/* Section 3 — Alignment technique cards */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-white">Alignment Techniques Explained</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'SFT', color: '#3b82f6',
              desc: 'Supervised Fine-Tuning trains a model on curated instruction-output pairs. The model learns to imitate the desired behavior directly from labeled examples.',
              chars: ['Simple and fast to train', 'No safety or preference signal', 'Quality depends entirely on dataset', 'Prone to distributional shift'],
              uses: 'Code assistants, document summarization, structured output generation',
            },
            {
              title: 'RLHF', color: '#22c55e',
              desc: 'Reinforcement Learning from Human Feedback uses human preference labels to train a reward model, then optimizes the LLM toward that reward via PPO.',
              chars: ['Captures nuanced human preferences', 'Expensive — requires human annotators', 'Reduces harmful outputs significantly', 'Risk of reward hacking'],
              uses: 'ChatGPT, Claude, Gemini — production safety-critical assistants',
            },
            {
              title: 'RLAIF', color: '#f97316',
              desc: 'Reinforcement Learning from AI Feedback replaces human annotators with an AI model that critiques and scores responses, enabling scalable alignment.',
              chars: ['Scalable — no human annotation cost', 'Inherits evaluator model biases', 'Enables iterative self-improvement', 'Two-step pipeline adds latency'],
              uses: 'Constitutional AI (Anthropic), scalable alignment research, low-resource settings',
            },
          ].map(({ title, color, desc, chars, uses }) => (
            <div key={title} className="rounded-xl border p-5 space-y-3" style={{ background: '#1a1d27', borderColor: color + '40' }}>
              <h3 className="font-bold text-base" style={{ color }}>{title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
              <ul className="space-y-1">
                {chars.map(c => (
                  <li key={c} className="text-xs text-gray-500 flex gap-1.5">
                    <span style={{ color }}>›</span> {c}
                  </li>
                ))}
              </ul>
              <div className="text-xs text-gray-600 pt-1">
                <span className="text-gray-500">Real-world: </span>{uses}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 4 — Comparison table */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-white">Technique Comparison</h2>
        <div className="overflow-x-auto rounded-xl border border-gray-700" style={{ background: '#1a1d27' }}>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="px-4 py-3 text-left text-gray-400 font-medium">Dimension</th>
                <th className="px-4 py-3 text-center text-blue-400 font-semibold">SFT</th>
                <th className="px-4 py-3 text-center text-green-400 font-semibold">RLHF</th>
                <th className="px-4 py-3 text-center text-orange-400 font-semibold">RLAIF</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map(({ label, sft, rlhf, rlaif }) => (
                <tr key={label} className="border-b border-gray-700/50 hover:bg-gray-800/20">
                  <td className="px-4 py-2.5 text-gray-400 font-medium">{label}</td>
                  <td className="px-4 py-2.5 text-center text-gray-300 text-xs">{sft}</td>
                  <td className="px-4 py-2.5 text-center text-gray-300 text-xs">{rlhf}</td>
                  <td className="px-4 py-2.5 text-center text-gray-300 text-xs">{rlaif}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 5 — Tech stack */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-white">Tech Stack</h2>
        <div className="rounded-xl border border-gray-700 divide-y divide-gray-700" style={{ background: '#1a1d27' }}>
          {TECH_STACK.map(({ cat, items }) => (
            <div key={cat} className="px-5 py-3 flex gap-4 text-sm">
              <span className="text-gray-500 w-28 shrink-0">{cat}</span>
              <span className="text-gray-300">{items}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

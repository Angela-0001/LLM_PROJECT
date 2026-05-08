import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Evaluate', icon: '⚡' },
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/datasets', label: 'Datasets', icon: '🗂️' },
  { to: '/history', label: 'History', icon: '🕓' },
  { to: '/responsible', label: 'Responsible AI', icon: '🛡️' },
  { to: '/about', label: 'Architecture', icon: '🏗️' },
]

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-gray-800" style={{ background: '#0f1117' }}>
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 h-14">
        <span className="text-white font-bold text-lg mr-6 shrink-0">
          Align<span className="text-blue-400">Eval</span>
        </span>
        <div className="flex items-center gap-1 overflow-x-auto">
          {links.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`
              }
            >
              <span>{icon}</span>
              {label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}

import { NavLink } from 'react-router-dom'
import {
  Home, Mic, Briefcase, Users, Zap, Mic2, PenLine,
  TrendingUp, History, User, Settings, Plus, AudioLines,
} from 'lucide-react'
import { useUser } from '../context/UserContext.jsx'

const sections = [
  {
    label: 'Home',
    items: [{ to: '/app', label: 'Home', icon: Home, end: true }],
  },
  {
    label: 'Practice',
    items: [
      { to: '/app/speaking', label: 'Speaking', icon: Mic },
      { to: '/app/interview', label: 'Interview', icon: Briefcase },
      { to: '/app/gd', label: 'GD', icon: Users },
      { to: '/app/jam', label: 'JAM', icon: Zap },
      { to: '/app/speech', label: 'Speech', icon: Mic2 },
      { to: '/app/writing', label: 'Writing', icon: PenLine },
    ],
  },
  {
    label: 'Improve',
    items: [
      { to: '/app/progress', label: 'Progress', icon: TrendingUp },
      { to: '/app/history', label: 'History', icon: History },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/app/profile', label: 'Profile', icon: User },
      { to: '/app/settings', label: 'Settings', icon: Settings },
    ],
  },
]

function NavItem({ to, label, icon: Icon, end, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
          isActive
            ? 'bg-brand-500/10 text-brand-600 dark:text-brand-300 font-medium'
            : 'text-ink-soft hover:bg-ink/5 dark:text-ink-faint dark:hover:bg-white/5'
        }`
      }
    >
      <Icon size={17} strokeWidth={2} />
      {label}
    </NavLink>
  )
}

export default function Sidebar({ onNewPractice, onNavigate, className = '' }) {
  const { user } = useUser()
  return (
    <aside className={`flex flex-col h-full bg-surface-soft dark:bg-surface-darkSoft border-r border-line dark:border-line-dark ${className}`}>
      <div className="flex items-center gap-2 px-5 h-16 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
          <AudioLines size={17} className="text-white" strokeWidth={2.25} />
        </div>
        <span className="font-display text-lg text-ink dark:text-ink-inverted">VoiCeRise</span>
      </div>

      <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-2 space-y-5">
        {sections.map((section) => (
          <div key={section.label}>
            <p className="px-3 text-xs font-medium tracking-wide text-ink-faint mb-1.5">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavItem key={item.to} {...item} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-line dark:border-line-dark space-y-3">
        <button
          onClick={onNewPractice}
          className="w-full flex items-center justify-center gap-2 rounded-full bg-brand-500 text-white text-sm font-medium py-2.5 hover:bg-brand-600 transition-colors shadow-soft"
        >
          <Plus size={16} strokeWidth={2.5} />
          New Practice
        </button>
        <NavLink
          to="/app/profile"
          onClick={onNavigate}
          className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-ink/5 dark:hover:bg-white/5"
        >
          <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-500/20 flex items-center justify-center text-sm font-medium text-brand-600 dark:text-brand-300">
            {(user.name || 'You').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink dark:text-ink-inverted truncate">
              {user.name || 'Your profile'}
            </p>
            <p className="text-xs text-ink-faint truncate">{user.level || 'Level not set'}</p>
          </div>
        </NavLink>
      </div>
    </aside>
  )
}

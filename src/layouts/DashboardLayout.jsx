import { useState } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { Menu, Plus, Home, Mic, TrendingUp, User } from 'lucide-react'
import Sidebar from '../components/Sidebar.jsx'
import NewPracticeModal from '../components/NewPracticeModal.jsx'

const mobileNavItems = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/speaking', label: 'Speak', icon: Mic },
  { to: '/app/progress', label: 'Progress', icon: TrendingUp },
  { to: '/app/profile', label: 'Profile', icon: User },
]

export default function DashboardLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="h-screen w-full flex bg-surface dark:bg-surface-dark">
      {/* Desktop sidebar */}
      <Sidebar
        className="hidden lg:flex w-64 shrink-0"
        onNewPractice={() => setModalOpen(true)}
      />

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setDrawerOpen(false)} />
          <Sidebar
            className="relative w-72 h-full animate-fadeUp"
            onNewPractice={() => {
              setDrawerOpen(false)
              setModalOpen(true)
            }}
            onNavigate={() => setDrawerOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center justify-between h-14 px-4 border-b border-line dark:border-line-dark bg-surface-soft dark:bg-surface-darkSoft shrink-0">
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-ink/5 dark:hover:bg-white/5"
          >
            <Menu size={19} className="text-ink dark:text-ink-inverted" />
          </button>
          <span className="font-display text-base text-ink dark:text-ink-inverted">VoiCeRise</span>
          <button
            onClick={() => setModalOpen(true)}
            aria-label="New practice"
            className="w-9 h-9 flex items-center justify-center rounded-full bg-brand-500 text-white"
          >
            <Plus size={17} strokeWidth={2.5} />
          </button>
        </header>

        <main key={location.pathname} className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-10 pb-24 lg:pb-10 animate-fadeUp">
          <div className="max-w-5xl mx-auto">
            <Outlet context={{ openNewPractice: () => setModalOpen(true) }} />
          </div>
        </main>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-soft dark:bg-surface-darkSoft border-t border-line dark:border-line-dark flex items-stretch">
          {mobileNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] ${
                  isActive ? 'text-brand-600 dark:text-brand-300' : 'text-ink-faint'
                }`
              }
            >
              <item.icon size={18} strokeWidth={2} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <NewPracticeModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}

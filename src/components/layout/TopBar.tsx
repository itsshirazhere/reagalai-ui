import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Search, Bell, Menu, LogOut, ShieldCheck } from 'lucide-react'
import { useAppStore } from '../../store'
import { useAuthStore } from '../../store/auth'
import { authLogout } from '../../lib/api'
import ThemeToggle from '../ui/ThemeToggle'
import { cn } from '../../lib/utils'

const PAGE_TITLES: Record<string, string> = {
  '/app/dashboard': 'Dashboard',
  '/app/leads':     'Leads',
  '/app/discovery': 'Discovery',
  '/app/pipeline':  'Pipeline',
  '/app/settings':  'Settings',
  '/app/projects':  'Projects',
  '/app/workspace': 'Workspace',
}

export default function TopBar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { toggleSidebar } = useAppStore()
  const { user, logout } = useAuthStore()
  const [searchFocused, setSearchFocused] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const title = PAGE_TITLES[location.pathname] ?? 'Reagal AI'
  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : 'RA'

  async function handleLogout() {
    try { await authLogout() } catch { /* ignore network errors */ }
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="h-16 flex items-center gap-4 px-6 border-b border-surface-border dark:border-dark-border bg-surface dark:bg-dark-surface flex-shrink-0">
      {/* Mobile hamburger */}
      <button
        onClick={toggleSidebar}
        className="md:hidden p-1.5 rounded-lg text-surface-text2 dark:text-dark-text2 hover:bg-surface-2 dark:hover:bg-dark-surface2"
      >
        <Menu size={20} />
      </button>

      <h1 className="text-lg font-semibold text-surface-text dark:text-dark-text">{title}</h1>

      <div className="flex-1" />

      {/* Search */}
      <div className={cn('relative hidden sm:flex items-center', searchFocused ? 'w-72' : 'w-56', 'transition-all duration-300')}>
        <Search size={16} className="absolute left-3 text-surface-text2 dark:text-dark-text2 pointer-events-none" />
        <input
          type="text"
          placeholder="Search leads…"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className={cn(
            'w-full pl-9 pr-4 py-2 text-sm rounded-xl',
            'bg-surface-2 dark:bg-dark-surface2',
            'border border-surface-border dark:border-dark-border',
            'text-surface-text dark:text-dark-text',
            'placeholder:text-surface-text2 dark:placeholder:text-dark-text2',
            'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
            'transition-all duration-200',
          )}
        />
      </div>

      {/* Notification bell */}
      <button className="relative p-2 rounded-xl text-surface-text2 dark:text-dark-text2 hover:bg-surface-2 dark:hover:bg-dark-surface2 transition-colors">
        <Bell size={18} />
        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-600" />
      </button>

      <ThemeToggle />

      {/* User avatar + dropdown */}
      <div className="relative">
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-surface-2 dark:hover:bg-dark-surface2 transition-colors"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {initials}
          </div>
          {user && (
            <div className="hidden sm:flex flex-col items-start leading-none">
              <span className="text-xs font-medium text-surface-text dark:text-dark-text max-w-[120px] truncate">
                {user.email}
              </span>
              {user.role === 'admin' && (
                <span className="flex items-center gap-0.5 text-[10px] text-brand-600 dark:text-brand-400 font-semibold mt-0.5">
                  <ShieldCheck size={10} />
                  Admin
                </span>
              )}
            </div>
          )}
        </button>

        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-full mt-1 z-20 w-52 rounded-xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border shadow-xl py-1 overflow-hidden">
              {user && (
                <div className="px-3 py-2.5 border-b border-surface-border dark:border-dark-border">
                  <p className="text-xs font-semibold text-surface-text dark:text-dark-text truncate">{user.email}</p>
                  <p className="text-[11px] text-surface-text2 dark:text-dark-text2 capitalize mt-0.5">{user.role}</p>
                </div>
              )}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-colors"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  )
}

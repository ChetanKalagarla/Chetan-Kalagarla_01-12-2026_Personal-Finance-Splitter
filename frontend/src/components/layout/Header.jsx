import {
  Menu,
  Search,
  Bell,
  LogOut,
  CalendarDays
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'

function Header({ onMenuClick, title = 'Dashboard' }) {
  const { user, logout } = useAuth()

  const displayName = user?.full_name || user?.email || 'My Account'
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={23} />
        </button>

        <div>
          <h1>{title}</h1>
          <p>Welcome, {displayName}</p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-date">
          <CalendarDays size={17} />
          <span>{new Date().toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          })}</span>
        </div>

        <button
          className="header-icon-button"
          aria-label="Search"
        >
          <Search size={20} />
        </button>

        <button
          className="header-icon-button notification-button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <button
          className="header-user"
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
        >
          <div className="header-avatar">{initial}</div>

          <div className="header-user-details">
            <strong>{displayName}</strong>
            <span>Sign out</span>
          </div>

          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}

export default Header


import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Receipt,
  Wallet,
  ChartNoAxesCombined,
  Settings,
  CircleHelp,
  Sparkles,
  LogOut,
  X
} from 'lucide-react'

const menuItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'My Groups', path: '/groups', icon: Users },
  { name: 'Expenses', path: '/expenses', icon: Receipt },
  { name: 'Settlements', path: '/settlements', icon: Wallet },
  { name: 'Reports & Analytics', path: '/reports', icon: ChartNoAxesCombined },
]

function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Wallet size={23} />
          </div>

          <div>
            <h2>SplitMate <span>AI</span></h2>
            <p>Smart expense management</p>
          </div>

          <button className="mobile-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <nav className="sidebar-nav">
            {menuItems.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? 'active' : ''}`
                  }
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="sidebar-ai-card">
          <div className="ai-card-icon">
            <Sparkles size={19} />
          </div>
          <h3>Smart Finance AI</h3>
          <p>Get intelligent insights into your shared expenses.</p>
          <NavLink to="/ai-insights" onClick={onClose}>
            Explore AI <span>→</span>
          </NavLink>
        </div>

        <div className="sidebar-bottom">
          <NavLink to="/settings" className="bottom-link" onClick={onClose}>
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>

          <NavLink to="/help" className="bottom-link" onClick={onClose}>
            <CircleHelp size={18} />
            <span>Help & Support</span>
          </NavLink>

          <div className="sidebar-profile">
            <div className="profile-avatar">C</div>
            <div className="profile-details">
              <h4>My Account</h4>
              <p>Personal Workspace</p>
            </div>
            <LogOut size={18} className="logout-icon" />
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar

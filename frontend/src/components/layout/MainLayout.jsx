import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

const pageTitles = {
  '/': 'Dashboard',
  '/groups': 'My Groups',
  '/expenses': 'Expenses',
  '/settlements': 'Settlements',
  '/reports': 'Reports & Analytics',
  '/ai-insights': 'AI Insights',
  '/settings': 'Settings',
  '/help': 'Help & Support',
}

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const pageTitle = pageTitles[location.pathname] || 'SplitMate AI'

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-area">
        <Header title={pageTitle} onMenuClick={() => setSidebarOpen(true)} />
        <main className="page-content">
          <div className="demo-notice" role="status">Live workspace | Dashboard, Groups, Expenses, Settlements and Reports use live data. Smart Finance AI integration is pending.</div>
          <Outlet />
        </main>
        <footer className="app-footer">
          <p>Â© {new Date().getFullYear()} SplitMate AI. All rights reserved.</p>
          <p>Manage shared expenses smarter.</p>
        </footer>
      </div>
    </div>
  )
}

export default MainLayout



import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

const TITLES = {
  '/': 'Dashboard',
  '/incidents': 'Incident Management',
}

function Icon({ name }) {
  if (name === 'dashboard') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>
  }
  if (name === 'incident') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 8v4.5M12 16h.01" /></svg>
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
}

export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const location = useLocation()
  const title = TITLES[location.pathname] || 'Incident details'

  function closeDrawer() {
    setDrawerOpen(false)
  }

  return (
    <div className="app-shell">
      {drawerOpen && <button className="drawer-scrim" aria-label="Close navigation" onClick={closeDrawer} />}
      <aside className={`sidebar ${drawerOpen ? 'sidebar-open' : ''}`}>
        <NavLink to="/" className="brand" onClick={closeDrawer}>
          <span className="brand-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15.5 9.2 6l3.1 6 2.5-4.4L20 18H7.2A4.3 4.3 0 0 1 4 15.5Z" /></svg></span>
          <span className="brand-copy"><strong>CloudOps</strong><small>Incident Management</small></span>
        </NavLink>

        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Primary navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`} onClick={closeDrawer}>
            <Icon name="dashboard" />Dashboard
          </NavLink>
          <NavLink to="/incidents" className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`} onClick={closeDrawer}>
            <Icon name="incident" />Incidents
          </NavLink>
        </nav>

        <div className="workspace-card">
          <span className="workspace-card-icon">O</span>
          <span><strong>Operations</strong><small>Workspace</small></span>
          <span className="workspace-chevron">⌄</span>
        </div>
        <div className="profile-card">
          <span className="profile-avatar">OP</span>
          <span><strong>Operations</strong><small>Incident response</small></span>
          <span className="profile-menu">•••</span>
        </div>
      </aside>

      <div className="main-column">
        <header className="top-header">
          <button className="menu-toggle" type="button" aria-label="Open navigation" onClick={() => setDrawerOpen(true)}>
            <Icon name="menu" />
          </button>
          <div className="header-title">
            <div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>{title}</strong></div>
            <h1>{title}</h1>
          </div>
          <div className="header-right">
            <span className="system-health"><i />All systems operational</span>
            <span className="header-avatar">OP</span>
          </div>
        </header>
        <main className="page-container"><Outlet /></main>
      </div>
    </div>
  )
}

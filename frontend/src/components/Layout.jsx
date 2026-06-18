import { Outlet, NavLink, useNavigate } from 'react-router-dom'

function decodeUsername() {
  try {
    const token = localStorage.getItem('token')
    if (!token) return ''
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.sub || payload.username || payload.name || ''
  } catch {
    return localStorage.getItem('username') || ''
  }
}

export default function Layout() {
  const navigate = useNavigate()
  const username = decodeUsername()

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    navigate('/login')
  }

  const navItems = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/contents', label: 'Contents' },
    { to: '/analytics', label: 'Analytics' },
    { to: '/abtests', label: 'A/B Tests' }
  ]

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="sidebar-logo">CTR</span>
          <span className="sidebar-title">Content CTR</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                'nav-link' + (isActive ? ' nav-link-active' : '')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          {username && (
            <div className="sidebar-user">
              <div className="user-avatar">{username.charAt(0).toUpperCase()}</div>
              <span className="user-name">{username}</span>
            </div>
          )}
          <button className="logout-btn" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}

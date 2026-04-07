import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'

export default function AdminLayout() {
  const { user, logout } = useAuth()
  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand"><span>⬡</span><span>Commerce</span></div>
        <nav className="sidebar-nav">
          <NavLink to="/admin/merchants"> Merchants</NavLink>
          <NavLink to="/admin/orders"> All Orders</NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">{user?.name}</div>
          <div className="sidebar-role">Administrator</div>
          <button className="btn btn-secondary btn-sm" onClick={logout}>Sign out</button>
        </div>
      </aside>
      <main className="dashboard-main"><Outlet /></main>
    </div>
  )
}

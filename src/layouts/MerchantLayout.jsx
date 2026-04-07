import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'

export default function MerchantLayout() {
  const { user, logout } = useAuth()
  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand"><span></span><span>{user?.tenant?.name ?? 'Store'}</span></div>
        <nav className="sidebar-nav">
          <NavLink to="/merchant/products"> Products</NavLink>
          <NavLink to="/merchant/orders"> Orders</NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">{user?.name}</div>
          <div className="sidebar-role">Merchant</div>
          <button className="btn btn-secondary btn-sm" onClick={logout}>Sign out</button>
        </div>
      </aside>
      <main className="dashboard-main"><Outlet /></main>
    </div>
  )
}

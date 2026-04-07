import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import useCartStore from '@/store/cartStore'

export default function CustomerLayout() {
  const { user, logout } = useAuth()
  const count = useCartStore(s => s.count())

  return (
    <div className="customer-layout">
      <header className="topbar">
        <span className="topbar-brand">Poojara</span>
        <nav className="topbar-nav">
          <NavLink to="/store">Store</NavLink>
          <NavLink to="/orders">My Orders</NavLink>
        </nav>
        <div className="topbar-actions">
          <NavLink to="/cart" className="cart-badge">
             Cart
            {count > 0 && <span className="cart-count">{count}</span>}
          </NavLink>
          <span style={{ fontSize: '.875rem', color: 'var(--muted)' }}>{user?.name}</span>
          <button className="btn btn-secondary btn-sm" onClick={logout}>Sign out</button>
        </div>
      </header>
      <div className="customer-main"><Outlet /></div>
    </div>
  )
}

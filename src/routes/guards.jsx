import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'

function Spinner() {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }}>
      <div className="spinner" />
    </div>
  )
}

export function GuestRoute() {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Outlet />
  const map = { admin: '/admin/merchants', merchant: '/merchant/products', customer: '/store' }
  return <Navigate to={map[user.role] ?? '/'} replace />
}

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <Spinner />
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

export function RoleRoute({ roles }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to="/unauthorized" replace />
  return <Outlet />
}

export function MerchantApprovedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'merchant') return <Navigate to="/unauthorized" replace />
  if (user.merchant_status !== 'approved') return <Navigate to="/pending-approval" replace />
  return <Outlet />
}

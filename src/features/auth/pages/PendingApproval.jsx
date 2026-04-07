import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'

export default function PendingApproval() {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  return (
    <div className="pending-page">
      <div className="pending-card">
        <div className="pending-icon">⏳</div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 600 }}>Application under review</h1>
        <p>Hi <strong>{user?.name}</strong>, your merchant account for <strong>{user?.tenant?.name}</strong> is pending admin approval.</p>
        <p style={{ color: 'var(--muted)', fontSize: '.9rem' }}>You can access your dashboard once approved. This usually takes less than 24 hours.</p>
        <button className="btn btn-secondary" onClick={async () => { await logout(); nav('/login', { replace: true }) }}>Sign out</button>
      </div>
    </div>
  )
}

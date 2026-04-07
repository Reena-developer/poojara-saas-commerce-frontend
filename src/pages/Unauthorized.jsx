import { useNavigate } from 'react-router-dom'

export default function Unauthorized() {
  const nav = useNavigate()
  return (
    <div className="pending-page">
      <div className="pending-card">
        <div className="pending-icon">🚫</div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 600 }}>Access denied</h1>
        <p style={{ color: 'var(--muted)' }}>You do not have permission to view this page.</p>
        <button className="btn btn-secondary" onClick={() => nav(-1)}>Go back</button>
      </div>
    </div>
  )
}

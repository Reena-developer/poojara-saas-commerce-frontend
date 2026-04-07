// src/layouts/AuthLayout.jsx
import { Outlet } from 'react-router-dom'
export default function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-brand"><span></span><span>Poojara</span></div>
      <Outlet />
    </div>
  )
}

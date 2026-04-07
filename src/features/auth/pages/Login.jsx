import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'

const REDIRECT = { admin: '/admin/merchants', merchant: '/merchant/products', customer: '/store' }

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.email) e.email = 'Required'
    if (!form.password) e.password = 'Required'
    return e
  }

  const submit = async e => {
    e.preventDefault()
    const v = validate()
    if (Object.keys(v).length) { setErrors(v); return }
    setErrors({}); setApiError(''); setLoading(true)
    try {
      const user = await login(form)
      if (user.role === 'merchant' && user.merchant_status !== 'approved') {
        nav('/pending-approval', { replace: true }); return
      }
      nav(REDIRECT[user.role] ?? '/', { replace: true })
    } catch (err) {
      setApiError(err.response?.data?.message ?? 'Invalid credentials.')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-card">
      <h1 className="auth-title">Welcome back</h1>
      <p className="auth-sub">Sign in to your account</p>
      {apiError && <div className="alert alert-error">{apiError}</div>}
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label>Email</label>
          <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" className={errors.email ? 'err' : ''} />
          {errors.email && <span className="field-err">{errors.email}</span>}
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" value={form.password} onChange={set('password')} placeholder="••••••••" className={errors.password ? 'err' : ''} />
          {errors.password && <span className="field-err">{errors.password}</span>}
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="auth-footer">No account? <Link to="/register">Create one</Link></p>
    </div>
  )
}

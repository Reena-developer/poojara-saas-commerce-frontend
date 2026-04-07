import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'

export default function Register() {
  const { register } = useAuth()
  const nav = useNavigate()
  const [role, setRole] = useState('customer')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '', business_name: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.email.trim()) e.email = 'Required'
    if (!form.password) e.password = 'Required'
    if (form.password.length < 8) e.password = 'Min 8 characters'
    if (form.password !== form.password_confirmation) e.password_confirmation = 'Passwords do not match'
    if (role === 'merchant' && !form.business_name.trim()) e.business_name = 'Required for merchant accounts'
    return e
  }

  const submit = async e => {
    e.preventDefault()
    const v = validate()
    if (Object.keys(v).length) { setFieldErrors(v); return }
    setFieldErrors({}); setApiError(''); setLoading(true)
    try {
      const payload = { ...form, role }
      if (role !== 'merchant') delete payload.business_name
      const user = await register(payload)
      nav(user.role === 'merchant' ? '/pending-approval' : '/store', { replace: true })
    } catch (err) {
      const se = err.response?.data?.errors
      if (se) {
        const mapped = {}
        Object.entries(se).forEach(([k, v]) => { mapped[k] = v[0] })
        setFieldErrors(mapped)
      } else setApiError(err.response?.data?.message ?? 'Registration failed.')
    } finally { setLoading(false) }
  }

  const F = ({ id, label, type = 'text', placeholder }) => (
    <div className="field">
      <label>{label}</label>
      <input id={id} type={type} value={form[id]} onChange={set(id)} placeholder={placeholder} className={fieldErrors[id] ? 'err' : ''} />
      {fieldErrors[id] && <span className="field-err">{fieldErrors[id]}</span>}
    </div>
  )

  return (
    <div className="auth-card">
      <h1 className="auth-title">Create account</h1>
      <div className="role-toggle">
        <button type="button" className={`role-btn ${role === 'customer' ? 'active' : ''}`} onClick={() => setRole('customer')}>Customer</button>
        <button type="button" className={`role-btn ${role === 'merchant' ? 'active' : ''}`} onClick={() => setRole('merchant')}>Merchant</button>
      </div>
      {role === 'merchant' && <div className="info-banner">Merchant accounts require admin approval before you can start selling.</div>}
      {apiError && <div className="alert alert-error">{apiError}</div>}
      <form onSubmit={submit} noValidate>
        <F id="name" label="Full name" placeholder="Jane Doe" />
        <F id="email" label="Email" type="email" placeholder="you@example.com" />
        <F id="phone" label="Phone (optional)" placeholder="+91 98765 43210" />
        {role === 'merchant' && <F id="business_name" label="Business name" placeholder="My Store" />}
        <F id="password" label="Password" type="password" placeholder="••••••••" />
        <F id="password_confirmation" label="Confirm password" type="password" placeholder="••••••••" />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating…' : 'Create account'}
        </button>
      </form>
      <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
    </div>
  )
}

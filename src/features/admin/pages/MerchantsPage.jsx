import { useEffect, useState } from 'react'
import adminApi from '@/features/admin/services/adminApi'

const STATUS_OPTS = ['', 'pending', 'approved', 'rejected']

export default function MerchantsPage() {
  const [merchants, setMerchants] = useState([])
  const [pagination, setPagination] = useState(null)
  const [filters, setFilters] = useState({ status: '', search: '', page: 1, per_page: 15 })
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)

  const load = async (f = filters) => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''))
      const { data } = await adminApi.getMerchants(params)
      setMerchants(data.data)
      setPagination(data.pagination)
    } catch { /* handled by interceptor */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleFilter = (k, v) => {
    const f = { ...filters, [k]: v, page: 1 }
    setFilters(f); load(f)
  }

  const handlePage = p => {
    const f = { ...filters, page: p }
    setFilters(f); load(f)
  }

  const handleApprove = async (id) => {
    if (!confirm('Approve this merchant and provision their schema?')) return
    setActionLoading(id)
    try {
      await adminApi.approveMerchant(id)
      load()
    } catch (err) {
      alert(err.response?.data?.message ?? 'Error approving merchant')
    } finally { setActionLoading(null) }
  }

  const handleReject = async (id) => {
    if (!confirm('Reject this merchant?')) return
    setActionLoading(id)
    try {
      await adminApi.rejectMerchant(id)
      load()
    } catch (err) {
      alert(err.response?.data?.message ?? 'Error rejecting merchant')
    } finally { setActionLoading(null) }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Merchants</h1>
      </div>
      <div className="page-content">
        <div className="filters">
          <input
            placeholder="Search name or email…"
            value={filters.search}
            onChange={e => handleFilter('search', e.target.value)}
          />
          <select value={filters.status} onChange={e => handleFilter('status', e.target.value)}>
            {STATUS_OPTS.map(s => <option key={s} value={s}>{s || 'All statuses'}</option>)}
          </select>
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th><th>Email</th><th>Business</th><th>Status</th><th>Joined</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={6} className="loading-row"><div className="spinner" /></td></tr>}
                {!loading && merchants.length === 0 && (
                  <tr><td colSpan={6} className="loading-row">No merchants found</td></tr>
                )}
                {!loading && merchants.map(m => (
                  <tr key={m.id}>
                    <td>{m.name}</td>
                    <td>{m.email}</td>
                    <td>{m.tenant?.name ?? '—'}</td>
                    <td><span className={`badge badge-${m.merchant_status}`}>{m.merchant_status}</span></td>
                    <td>{new Date(m.created_at).toLocaleDateString()}</td>
                    <td style={{ display: 'flex', gap: '.5rem' }}>
                      {m.merchant_status === 'pending' && (
                        <>
                          <button
                            className="btn btn-accent btn-sm"
                            disabled={actionLoading === m.id}
                            onClick={() => handleApprove(m.id)}
                          >Approve</button>
                          <button
                            className="btn btn-danger btn-sm"
                            disabled={actionLoading === m.id}
                            onClick={() => handleReject(m.id)}
                          >Reject</button>
                        </>
                      )}
                      {m.merchant_status !== 'pending' && <span style={{ color: 'var(--muted)', fontSize: '.85rem' }}>—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {pagination && pagination.last_page > 1 && (
          <div className="pagination">
            <button disabled={pagination.current_page === 1} onClick={() => handlePage(pagination.current_page - 1)}>‹</button>
            {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map(p => (
              <button key={p} className={p === pagination.current_page ? 'active' : ''} onClick={() => handlePage(p)}>{p}</button>
            ))}
            <button disabled={pagination.current_page === pagination.last_page} onClick={() => handlePage(pagination.current_page + 1)}>›</button>
          </div>
        )}
      </div>
    </>
  )
}

import { useEffect, useState } from 'react'
import merchantApi from '@/features/merchant/services/merchantApi'

const STATUSES = ['placed', 'processing', 'shipped', 'delivered', 'cancelled']

export default function MerchantOrdersPage() {
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState(null)
  const [filters, setFilters] = useState({ status: '', page: 1, per_page: 15 })
  const [loading, setLoading] = useState(true)
  const [detail, setDetail] = useState(null)
  const [statusLoading, setStatusLoading] = useState(null)

  const load = async (f = filters) => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''))
      const { data } = await merchantApi.getOrders(params)
      setOrders(data.data)
      setPagination(data.pagination)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleFilter = (k, v) => {
    const f = { ...filters, [k]: v, page: 1 }
    setFilters(f); load(f)
  }

  const viewDetail = async (id) => {
    try {
      const { data } = await merchantApi.getOrder(id)
      setDetail(data.data)
    } catch { }
  }

  const handleStatus = async (orderId, status) => {
    setStatusLoading(orderId)
    try {
      await merchantApi.updateStatus(orderId, status)
      load()
      if (detail?.id === orderId) setDetail(d => ({ ...d, status }))
    } catch { } finally { setStatusLoading(null) }
  }

  return (
    <>
      <div className="page-header"><h1 className="page-title">Orders</h1></div>
      <div className="page-content">
        <div className="filters">
          <select value={filters.status} onChange={e => handleFilter('status', e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Customer</th><th>Status</th><th>Total</th><th>Date</th><th></th></tr></thead>
              <tbody>
                {loading && <tr><td colSpan={6} className="loading-row"><div className="spinner" /></td></tr>}
                {!loading && orders.length === 0 && <tr><td colSpan={6} className="loading-row">No orders yet</td></tr>}
                {!loading && orders.map(o => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{o.customer?.name ?? '—'}</td>
                    <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                    <td>₹{Number(o.total_amount).toFixed(2)}</td>
                    <td>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td><button className="btn btn-secondary btn-sm" onClick={() => viewDetail(o.id)}>View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {pagination && pagination.last_page > 1 && (
          <div className="pagination">
            <button disabled={pagination.current_page === 1} onClick={() => handleFilter('page', pagination.current_page - 1)}>‹</button>
            {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map(p => (
              <button key={p} className={p === pagination.current_page ? 'active' : ''} onClick={() => handleFilter('page', p)}>{p}</button>
            ))}
            <button disabled={pagination.current_page === pagination.last_page} onClick={() => handleFilter('page', pagination.current_page + 1)}>›</button>
          </div>
        )}

        {detail && (
          <div className="modal-overlay" onClick={() => setDetail(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-title">Order #{detail.id}</div>
              <p><strong>Customer:</strong> {detail.customer?.name} ({detail.customer?.email})</p>
              <p style={{ marginTop: '.5rem' }}><strong>Status:</strong> <span className={`badge badge-${detail.status}`}>{detail.status}</span></p>
              <p><strong>Total:</strong> ₹{Number(detail.total_amount).toFixed(2)}</p>

              <div style={{ marginTop: '1rem' }}>
                <label style={{ fontSize: '.8rem', color: 'var(--muted)', fontWeight: 500 }}>UPDATE STATUS</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem', marginTop: '.5rem' }}>
                  {STATUSES.map(s => (
                    <button
                      key={s}
                      className={`btn btn-sm ${detail.status === s ? 'btn-accent' : 'btn-secondary'}`}
                      disabled={statusLoading === detail.id}
                      onClick={() => handleStatus(detail.id, s)}
                    >{s}</button>
                  ))}
                </div>
              </div>

              <table style={{ marginTop: '1rem', width: '100%' }}>
                <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
                <tbody>
                  {detail.items?.map(item => (
                    <tr key={item.id}>
                      <td>{item.product?.name ?? `#${item.product_id}`}</td>
                      <td>{item.quantity}</td>
                      <td>₹{Number(item.unit_price).toFixed(2)}</td>
                      <td>₹{Number(item.subtotal).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="modal-actions">
                <button className="btn btn-secondary" onClick={() => setDetail(null)}>Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

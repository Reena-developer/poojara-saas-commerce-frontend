import { useEffect, useState } from 'react'
import customerApi from '@/features/customer/services/customerApi'

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState(null)
  const [filters, setFilters] = useState({ status: '', page: 1, per_page: 15 })
  const [loading, setLoading] = useState(true)
  const [detail, setDetail] = useState(null)

  const load = async (f = filters) => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''))
      const { data } = await customerApi.getOrders(params)
      setOrders(data.data)
      setPagination(data.pagination)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleFilter = (k, v) => {
    const f = { ...filters, [k]: v, page: 1 }
    setFilters(f); load(f)
  }

  const viewDetail = async (order) => {
    try {
      const { data } = await customerApi.getOrder(order.id, order.schema_name)
      setDetail(data.data)
    } catch { }
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '1.25rem' }}>My Orders</h1>

      <div className="filters">
        <select value={filters.status} onChange={e => handleFilter('status', e.target.value)}>
          <option value="">All statuses</option>
          {['placed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s =>
            <option key={s} value={s}>{s}</option>
          )}
        </select>
      </div>

      {loading && <div className="loading-row"><div className="spinner" /></div>}

      {!loading && orders.length === 0 && (
        <div className="empty">
          <div className="empty-icon">📦</div>
          <p>No orders yet.</p>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
          {orders.map(o => (
            <div key={`${o.id}-${o.schema_name}`} className="card card-sm" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500 }}>Order #{o.id}</div>
                <div style={{ fontSize: '.85rem', color: 'var(--muted)' }}>
                  {o.merchant_name} · {new Date(o.created_at).toLocaleDateString()}
                </div>
              </div>
              <span className={`badge badge-${o.status}`}>{o.status}</span>
              <div style={{ fontWeight: 600 }}>₹{Number(o.total_amount).toFixed(2)}</div>
              <button className="btn btn-secondary btn-sm" onClick={() => viewDetail(o)}>Details</button>
            </div>
          ))}
        </div>
      )}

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
            <p><strong>Status:</strong> <span className={`badge badge-${detail.status}`}>{detail.status}</span></p>
            <p><strong>Total:</strong> ₹{Number(detail.total_amount).toFixed(2)}</p>
            {detail.notes && <p><strong>Notes:</strong> {detail.notes}</p>}
            <table style={{ marginTop: '1rem', width: '100%' }}>
              <thead><tr><th>Product</th><th>Qty</th><th>Unit</th><th>Subtotal</th></tr></thead>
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
  )
}

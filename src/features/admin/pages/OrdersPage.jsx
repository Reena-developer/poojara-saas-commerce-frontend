import { useEffect, useState } from 'react'
import adminApi from '@/features/admin/services/adminApi'

const STATUS_OPTS = ['', 'placed', 'processing', 'shipped', 'delivered', 'cancelled']

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [pagination, setPagination] = useState(null)
  const [filters, setFilters] = useState({ status: '', date_from: '', date_to: '', page: 1, per_page: 15 })
  const [loading, setLoading] = useState(true)
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const load = async (f = filters) => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''))
      const { data } = await adminApi.getOrders(params)
      setOrders(data.data)
      setPagination(data.pagination)
    } catch { }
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

  const viewDetail = async (order) => {
    setDetailLoading(true)
    try {
      const { data } = await adminApi.getOrderDetail(order.id, order.schema_name)
      setDetail(data.data)
    } catch { } finally { setDetailLoading(false) }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">All Orders</h1>
      </div>
      <div className="page-content">
        <div className="filters">
          <select value={filters.status} onChange={e => handleFilter('status', e.target.value)}>
            {STATUS_OPTS.map(s => <option key={s} value={s}>{s || 'All statuses'}</option>)}
          </select>
          <input type="date" value={filters.date_from} onChange={e => handleFilter('date_from', e.target.value)} placeholder="From" />
          <input type="date" value={filters.date_to} onChange={e => handleFilter('date_to', e.target.value)} placeholder="To" />
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>ID</th><th>Customer</th><th>Merchant</th><th>Status</th><th>Total</th><th>Date</th><th></th></tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={7} className="loading-row"><div className="spinner" /></td></tr>}
                {!loading && orders.length === 0 && <tr><td colSpan={7} className="loading-row">No orders found</td></tr>}
                {!loading && orders.map(o => (
                  <tr key={`${o.id}-${o.schema_name}`}>
                    <td>#{o.id}</td>
                    <td>{o.customer?.name ?? '—'}<br /><small style={{ color: 'var(--muted)' }}>{o.customer?.email}</small></td>
                    <td>{o.merchant_name}</td>
                    <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                    <td>₹{Number(o.total_amount).toFixed(2)}</td>
                    <td>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => viewDetail(o)}>View</button>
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

        {/* Order detail modal */}
        {(detail || detailLoading) && (
          <div className="modal-overlay" onClick={() => setDetail(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-title">Order Detail</div>
              {detailLoading && <div className="spinner" />}
              {detail && !detailLoading && (
                <>
                  <p><strong>Status:</strong> <span className={`badge badge-${detail.status}`}>{detail.status}</span></p>
                  <p><strong>Total:</strong> ₹{Number(detail.total_amount).toFixed(2)}</p>
                  {detail.customer && <p><strong>Customer:</strong> {detail.customer.name} ({detail.customer.email})</p>}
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
                </>
              )}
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

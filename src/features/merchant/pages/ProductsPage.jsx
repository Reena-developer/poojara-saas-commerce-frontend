import { useEffect, useRef, useState } from 'react'
import merchantApi from '@/features/merchant/services/merchantApi'

const EMPTY_FORM = { name: '', sku: '', description: '', price: '', stock_quantity: '', status: 'active' }

export default function MerchantProductsPage() {
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState(null)
  const [filters, setFilters] = useState({ status: '', search: '', page: 1, per_page: 15 })
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // null | 'create' | 'edit'
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [importLoading, setImportLoading] = useState(false)
  const fileRef = useRef()

  const load = async (f = filters) => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''))
      const { data } = await merchantApi.getProducts(params)
      setProducts(data.data)
      setPagination(data.pagination)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleFilter = (k, v) => {
    const f = { ...filters, [k]: v, page: 1 }
    setFilters(f); load(f)
  }

  const openCreate = () => { setForm(EMPTY_FORM); setFormErrors({}); setEditing(null); setModal('create') }
  const openEdit = (p) => { setForm({ name: p.name, sku: p.sku, description: p.description ?? '', price: p.price, stock_quantity: p.stock_quantity, status: p.status }); setEditing(p); setFormErrors({}); setModal('edit') }

  const handleSave = async e => {
    e.preventDefault()
    setSaving(true); setFormErrors({})
    try {
      if (modal === 'create') await merchantApi.createProduct(form)
      else await merchantApi.updateProduct(editing.id, form)
      setModal(null); load()
    } catch (err) {
      const se = err.response?.data?.errors
      if (se) {
        const mapped = {}
        Object.entries(se).forEach(([k, v]) => { mapped[k] = v[0] })
        setFormErrors(mapped)
      }
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    try { await merchantApi.deleteProduct(id); load() } catch { }
  }

  const handleImport = async e => {
    const file = e.target.files[0]
    if (!file) return
    setImportLoading(true)
    const fd = new FormData()
    fd.append('file', file)
    try {
      await merchantApi.importProducts(fd)
      alert('Import queued! Products will appear shortly.')
      setTimeout(() => load(), 3000)
    } catch (err) {
      alert(err.response?.data?.message ?? 'Import failed')
    } finally { setImportLoading(false); fileRef.current.value = '' }
  }

  const F = ({ k, label, type = 'text', as }) => (
    <div className="field">
      <label>{label}</label>
      {as === 'textarea'
        ? <textarea rows={3} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} className={formErrors[k] ? 'err' : ''} />
        : as === 'select'
          ? <select value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          : <input type={type} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} className={formErrors[k] ? 'err' : ''} />
      }
      {formErrors[k] && <span className="field-err">{formErrors[k]}</span>}
    </div>
  )

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Products</h1>
        <div style={{ display: 'flex', gap: '.75rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => fileRef.current.click()} disabled={importLoading}>
            {importLoading ? 'Importing…' : '⬆ Import CSV'}
          </button>
          <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={handleImport} />
          <button className="btn btn-accent btn-sm" onClick={openCreate}>+ New Product</button>
        </div>
      </div>
      <div className="page-content">
        <div className="filters">
          <input placeholder="Search name or SKU…" value={filters.search} onChange={e => handleFilter('search', e.target.value)} />
          <select value={filters.status} onChange={e => handleFilter('status', e.target.value)}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {loading && <tr><td colSpan={6} className="loading-row"><div className="spinner" /></td></tr>}
                {!loading && products.length === 0 && <tr><td colSpan={6} className="loading-row">No products yet. Create one!</td></tr>}
                {!loading && products.map(p => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '.85rem' }}>{p.sku}</td>
                    <td>₹{Number(p.price).toFixed(2)}</td>
                    <td>{p.stock_quantity}</td>
                    <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                    <td style={{ display: 'flex', gap: '.5rem' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
                    </td>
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

        {modal && (
          <div className="modal-overlay" onClick={() => setModal(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-title">{modal === 'create' ? 'New Product' : 'Edit Product'}</div>
              <form onSubmit={handleSave}>
                <F k="name" label="Name" />
                <F k="sku" label="SKU" />
                <F k="description" label="Description" as="textarea" />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
                  <F k="price" label="Price" type="number" />
                  <F k="stock_quantity" label="Stock" type="number" />
                </div>
                <F k="status" label="Status" as="select" />
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                  <button type="submit" className="btn btn-accent" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

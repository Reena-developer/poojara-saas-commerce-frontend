import { useEffect, useState } from 'react'
import productApi from '@/features/products/services/productApi'
import useCartStore from '@/store/cartStore'

export default function StorePage() {
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState(null)
  const [filters, setFilters] = useState({ search: '', min_price: '', max_price: '', sort_by: 'created_at', sort_dir: 'desc', page: 1, per_page: 16 })
  const [loading, setLoading] = useState(true)
  const addItem = useCartStore(s => s.addItem)
  const [added, setAdded] = useState({})

  const load = async (f = filters) => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''))
      const { data } = await productApi.browse(params)
      setProducts(data.data)
      setPagination(data.pagination)
    } catch { } finally { setLoading(false) }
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

  const handleAdd = (product) => {
    addItem(product, 1)
    setAdded(a => ({ ...a, [product.id]: true }))
    setTimeout(() => setAdded(a => ({ ...a, [product.id]: false })), 1500)
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '1.25rem' }}>Browse Products</h1>

      <div className="filters">
        <input placeholder="Search products…" value={filters.search} onChange={e => handleFilter('search', e.target.value)} />
        <input type="number" placeholder="Min price" value={filters.min_price} onChange={e => handleFilter('min_price', e.target.value)} style={{ width: 100 }} />
        <input type="number" placeholder="Max price" value={filters.max_price} onChange={e => handleFilter('max_price', e.target.value)} style={{ width: 100 }} />
        <select value={`${filters.sort_by}:${filters.sort_dir}`} onChange={e => {
          const [sort_by, sort_dir] = e.target.value.split(':')
          const f = { ...filters, sort_by, sort_dir, page: 1 }
          setFilters(f); load(f)
        }}>
          <option value="created_at:desc">Newest</option>
          <option value="created_at:asc">Oldest</option>
          <option value="price:asc">Price: Low → High</option>
          <option value="price:desc">Price: High → Low</option>
          <option value="name:asc">Name A–Z</option>
        </select>
      </div>

      {loading && <div className="loading-row"><div className="spinner" /></div>}

      {!loading && products.length === 0 && (
        <div className="empty">
          <div className="empty-icon">🛍</div>
          <p>No products available yet.</p>
        </div>
      )}

      {!loading && (
        <div className="product-grid">
          {products.map(p => (
            <div key={`${p.id}-${p.schema_name}`} className="product-card">
              <div className="product-img">
                {p.primary_image
                  ? <img src={p.primary_image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : '📦 No image'}
              </div>
              <div className="product-body">
                <div className="product-name">{p.name}</div>
                <div className="product-sku">SKU: {p.sku}</div>
                <div className="product-price">₹{Number(p.price).toFixed(2)}</div>
                <div className="product-stock">{p.stock_quantity > 0 ? `${p.stock_quantity} in stock` : <span style={{ color: 'var(--error)' }}>Out of stock</span>}</div>
                <div className="product-merchant">by {p.merchant_name}</div>
                <button
                  className="btn btn-accent btn-sm"
                  style={{ width: '100%', marginTop: '.75rem' }}
                  disabled={p.stock_quantity === 0 || added[p.id]}
                  onClick={() => handleAdd(p)}
                >
                  {added[p.id] ? '✓ Added' : 'Add to cart'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination && pagination.last_page > 1 && (
        <div className="pagination">
          <button disabled={pagination.current_page === 1} onClick={() => handlePage(pagination.current_page - 1)}>‹ Prev</button>
          <span style={{ padding: '0 .75rem', fontSize: '.875rem', color: 'var(--muted)' }}>
            Page {pagination.current_page} of {pagination.last_page}
          </span>
          <button disabled={pagination.current_page === pagination.last_page} onClick={() => handlePage(pagination.current_page + 1)}>Next ›</button>
        </div>
      )}
    </div>
  )
}

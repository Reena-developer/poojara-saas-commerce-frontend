import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useCartStore from '@/store/cartStore'
import customerApi from '@/features/customer/services/customerApi'

export default function CartPage() {
  const { items, removeItem, updateQty, clear, total, tenantId } = useCartStore()
  const nav = useNavigate()
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState('')
  const [notes, setNotes] = useState('')

  const handlePlaceOrder = async () => {
    if (!items.length) return
    setPlacing(true); setError('')
    try {
      const payload = {
        tenant_id: tenantId,
        notes,
        items: items.map(i => ({ product_id: i.product.id, quantity: i.quantity })),
      }
      await customerApi.placeOrder(payload)
      clear()
      nav('/orders')
    } catch (err) {
      setError(err.response?.data?.message ?? 'Failed to place order. Please try again.')
    } finally { setPlacing(false) }
  }

  if (!items.length) return (
    <div className="empty">
      <div className="empty-icon">🛒</div>
      <p>Your cart is empty.</p>
      <button className="btn btn-accent" style={{ marginTop: '1rem' }} onClick={() => nav('/store')}>Browse products</button>
    </div>
  )

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '1.25rem' }}>Your Cart</h1>

      {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

      <div className="card">
        <div style={{ fontSize: '.8rem', color: 'var(--muted)', marginBottom: '.75rem' }}>
          Merchant: <strong>{items[0]?.merchant_name}</strong>
        </div>

        {items.map(item => (
          <div key={`${item.product.id}-${item.schema_name}`} className="cart-item">
            <div className="cart-item-info">
              <div className="cart-item-name">{item.product.name}</div>
              <div className="cart-item-meta">SKU: {item.product.sku} · ₹{Number(item.product.price).toFixed(2)} each</div>
            </div>
            <div className="qty-control">
              <button className="qty-btn" onClick={() => updateQty(item.product.id, item.schema_name, item.quantity - 1)}>−</button>
              <span style={{ minWidth: 28, textAlign: 'center' }}>{item.quantity}</span>
              <button className="qty-btn" onClick={() => updateQty(item.product.id, item.schema_name, item.quantity + 1)}>+</button>
            </div>
            <div style={{ fontWeight: 600, minWidth: 80, textAlign: 'right' }}>
              ₹{(Number(item.product.price) * item.quantity).toFixed(2)}
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => removeItem(item.product.id, item.schema_name)}>✕</button>
          </div>
        ))}

        <div className="cart-summary">
          <div className="field">
            <label>Order notes (optional)</label>
            <textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Delivery instructions…" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
            <div>
              <div style={{ color: 'var(--muted)', fontSize: '.875rem' }}>Total</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 600 }}>₹{total().toFixed(2)}</div>
            </div>
            <button className="btn btn-accent" disabled={placing} onClick={handlePlaceOrder}>
              {placing ? 'Placing order…' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>

      <button className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }} onClick={clear}>Clear cart</button>
    </div>
  )
}

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],        
      tenantId: null,

      addItem: (product, quantity = 1) => {
        const items = get().items
        const existing = items.find(i => i.product.id === product.id && i.schema_name === product.schema_name)
        if (existing) {
          set({ items: items.map(i =>
            i.product.id === product.id && i.schema_name === product.schema_name
              ? { ...i, quantity: i.quantity + quantity }
              : i
          )})
        } else {
         
          const newItems = items.filter(i => i.merchant_id === product.merchant_id)
          set({
            items: [...newItems, {
              product,
              quantity,
              schema_name:   product.schema_name,
              merchant_id:   product.merchant_id,
              merchant_name: product.merchant_name,
            }],
            tenantId: product.merchant_id,
          })
        }
      },

      removeItem: (productId, schemaName) => {
        const items = get().items.filter(i => !(i.product.id === productId && i.schema_name === schemaName))
        set({ items, tenantId: items.length ? get().tenantId : null })
      },

      updateQty: (productId, schemaName, quantity) => {
        if (quantity < 1) return get().removeItem(productId, schemaName)
        set({ items: get().items.map(i =>
          i.product.id === productId && i.schema_name === schemaName
            ? { ...i, quantity }
            : i
        )})
      },

      clear: () => set({ items: [], tenantId: null }),

      total: () => get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: 'saas-cart' }
  )
)

export default useCartStore

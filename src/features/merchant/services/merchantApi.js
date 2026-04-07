import api from '@/services/axios'

const merchantApi = {
  getProducts:   (params) => api.get('/merchant/products', { params }),
  createProduct: (data)   => api.post('/merchant/products', data),
  updateProduct: (id, data) => api.put(`/merchant/products/${id}`, data),
  deleteProduct: (id)     => api.delete(`/merchant/products/${id}`),
  updateStock:   (id, qty) => api.patch(`/merchant/products/${id}/stock`, { stock_quantity: qty }),
  importProducts:(formData) => api.post('/merchant/products/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getOrders:     (params) => api.get('/merchant/orders', { params }),
  getOrder:      (id)     => api.get(`/merchant/orders/${id}`),
  updateStatus:  (id, status) => api.patch(`/merchant/orders/${id}/status`, { status }),
}

export default merchantApi

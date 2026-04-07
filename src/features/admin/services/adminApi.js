import api from '@/services/axios'

const adminApi = {
  getMerchants:     (params) => api.get('/admin/merchants', { params }),
  approveMerchant:  (id)     => api.patch(`/admin/merchants/${id}/approve`),
  rejectMerchant:   (id)     => api.patch(`/admin/merchants/${id}/reject`),
  getOrders:        (params) => api.get('/admin/orders', { params }),
  getOrderDetail:   (id, schemaName) => api.get(`/admin/orders/${id}`, { params: { schema_name: schemaName } }),
}

export default adminApi

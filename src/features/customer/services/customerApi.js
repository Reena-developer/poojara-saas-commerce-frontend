import api from '@/services/axios'

const customerApi = {
  placeOrder:  (data)   => api.post('/customer/orders', data),
  getOrders:   (params) => api.get('/customer/orders', { params }),
  getOrder:    (id, schemaName) => api.get(`/customer/orders/${id}`, { params: { schema_name: schemaName } }),
}

export default customerApi

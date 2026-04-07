import api from '@/services/axios'

const productApi = {
  browse:  (params) => api.get('/products', { params }),
  getOne:  (id, schemaName) => api.get(`/products/${id}`, { params: { schema_name: schemaName } }),
}

export default productApi

import { API_CONFIG, apiRequest } from './api.js'

export const usuariosService = {
  list() { return apiRequest(API_CONFIG.endpoints.usuarios) },
  create(data) {
    return apiRequest(API_CONFIG.endpoints.usuarios, { method: 'POST', body: JSON.stringify(data) })
  },
}

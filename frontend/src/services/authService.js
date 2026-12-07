import { API_CONFIG, apiRequest } from './api.js'

export const authService = {
  async login({ email, senha }) {
    return apiRequest(API_CONFIG.endpoints.authLogin, {
      method: 'POST',
      body: JSON.stringify({ email: email?.trim(), senha }),
    })
  },
  async logout() {
    await apiRequest(API_CONFIG.endpoints.authLogout, { method: 'POST' })
  },
  async getSession() {
    try {
      const session = await apiRequest(API_CONFIG.endpoints.authMe)
      return session?.user || session || null
    } catch { return null }
  },
}

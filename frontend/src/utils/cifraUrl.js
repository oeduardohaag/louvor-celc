const env = import.meta.env || {}
const API_BASE_URL = (env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '')
const CIFRAS_BASE_URL = (env.VITE_CIFRAS_BASE_URL || '/uploads/cifras').replace(/\/$/, '')

export function normalizeCifraUrl(path, baseURL = CIFRAS_BASE_URL) {
  if (!path || typeof path !== 'string') return ''
  const value = path.trim()
  if (!value) return ''
  if (/^(https?:|data:|blob:)/i.test(value)) return value
  if (value.startsWith('/cifras/')) return `${API_BASE_URL}${value}`
  if (/^\/?uploads\/cifras\//.test(value)) {
    const relativePath = value.replace(/^\/?uploads\/cifras\//, '')
    return `${baseURL}/${relativePath}`
  }
  if (value.startsWith('/')) return value
  return `${baseURL}/${value.replace(/^\/+/, '')}`
}

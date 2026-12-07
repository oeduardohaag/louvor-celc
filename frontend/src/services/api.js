const env = import.meta.env || {}

export const API_CONFIG = {
  baseURL: (env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  endpoints: {
    authLogin: env.VITE_AUTH_LOGIN_ENDPOINT || '/auth/login',
    authMe: env.VITE_AUTH_ME_ENDPOINT || '/auth/me',
    authLogout: env.VITE_AUTH_LOGOUT_ENDPOINT || '/auth/logout',
    cultos: env.VITE_CULTOS_ENDPOINT || '/cultos',
    musicas: env.VITE_MUSICAS_ENDPOINT || '/musicas',
    membros: env.VITE_MEMBROS_ENDPOINT || '/membros',
    usuarios: env.VITE_USUARIOS_ENDPOINT || '/usuarios',
  },
}

export const isApiConfigured = () => Boolean(API_CONFIG.baseURL)

export function endpoint(path) {
  return `${API_CONFIG.baseURL}${path.startsWith('/') ? path : `/${path}`}`
}

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {})
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  const response = await fetch(endpoint(path), { credentials: 'include', ...options, headers })
  const contentType = response.headers.get('content-type') || ''
  const body = contentType.includes('application/json') ? await response.json() : await response.text()
  if (!response.ok) {
    const message = typeof body === 'object' ? body.message || body.error : body
    throw new Error(message || `Falha ao comunicar com a API (${response.status}).`)
  }
  return body
}

export function readMockCollection(key, seed) {
  try {
    const stored = localStorage.getItem(`louvor-celc:${key}`)
    return stored ? JSON.parse(stored) : seed
  } catch {
    return seed
  }
}

export function writeMockCollection(key, value) {
  localStorage.setItem(`louvor-celc:${key}`, JSON.stringify(value))
  return value
}

export function newId(prefix) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() || Date.now().toString(36)}`
}

export function apiErrorMessage(error) {
  return error?.message || 'Não foi possível concluir a operação. Tente novamente.'
}

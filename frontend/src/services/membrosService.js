import { API_CONFIG, apiRequest, isApiConfigured, newId, readMockCollection, writeMockCollection } from './api.js'

const SEED_MEMBROS = [
  { id: 'm01', nome: 'Mariana Costa', email: 'mariana@celc.org.br', funcao: 'Vocal', lider: true, ativo: true },
  { id: 'm02', nome: 'Lucas Almeida', email: 'lucas@celc.org.br', funcao: 'Vocal', lider: false, ativo: true },
  { id: 'm03', nome: 'Ana Beatriz Santos', email: 'ana@celc.org.br', funcao: 'Teclado', lider: false, ativo: true },
  { id: 'm04', nome: 'Rafael Oliveira', email: 'rafael@celc.org.br', funcao: 'Violão', lider: false, ativo: true },
  { id: 'm05', nome: 'Camila Ferreira', email: 'camila@celc.org.br', funcao: 'Vocal', lider: false, ativo: true },
  { id: 'm06', nome: 'Pedro Henrique Lima', email: 'pedro@celc.org.br', funcao: 'Bateria', lider: false, ativo: true },
  { id: 'm07', nome: 'Isabela Rocha', email: 'isabela@celc.org.br', funcao: 'Baixo', lider: false, ativo: true },
]
const collection = () => readMockCollection('membros', SEED_MEMBROS)

export const membrosService = {
  async list() { return isApiConfigured() ? apiRequest(API_CONFIG.endpoints.membros) : collection() },
  async create(data) {
    if (isApiConfigured()) return apiRequest(API_CONFIG.endpoints.membros, { method: 'POST', body: JSON.stringify(data) })
    const item = { ...data, id: newId('m'), ativo: data.ativo ?? true }
    writeMockCollection('membros', [item, ...collection()]); return item
  },
  async update(id, data) {
    if (isApiConfigured()) return apiRequest(`${API_CONFIG.endpoints.membros}/${id}`, { method: 'PUT', body: JSON.stringify(data) })
    const updated = collection().map(item => item.id === id ? { ...item, ...data } : item)
    writeMockCollection('membros', updated); return updated.find(item => item.id === id)
  },
  async remove(id) {
    if (isApiConfigured()) return apiRequest(`${API_CONFIG.endpoints.membros}/${id}`, { method: 'DELETE' })
    writeMockCollection('membros', collection().filter(item => item.id !== id)); return { success: true }
  },
}

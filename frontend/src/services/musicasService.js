import { API_CONFIG, apiRequest, isApiConfigured, newId, readMockCollection, writeMockCollection } from './api.js'

const SEED_MUSICAS = [
  { id: 's01', nome: 'Bondade de Deus', versao: 'Isaias Saad · 2019', observacao: 'Versão congregacional', cifra: 'demo-cifra.svg' },
  { id: 's02', nome: 'A Casa É Sua', versao: 'Casa Worship · 2019', observacao: 'Começo suave, crescer no refrão', cifra: 'demo-cifra.svg' },
  { id: 's03', nome: 'Gratidão', versao: 'Fhop Music · 2021', observacao: 'Introdução instrumental', cifra: 'demo-cifra.svg' },
  { id: 's04', nome: 'Ousado Amor', versao: 'Isaías Saad · 2018', observacao: 'Tom original', cifra: '' },
  { id: 's05', nome: 'Tu És + Águas Purificadoras', versao: 'Fhop Music · Medley', observacao: 'Medley de adoração', cifra: 'demo-cifra.svg' },
  { id: 's06', nome: 'Pra Sempre', versao: 'Fernandinho · 2013', observacao: 'Final congregacional', cifra: '' },
  { id: 's07', nome: 'Santo Espírito', versao: 'Laura Souguellis · 2014', observacao: 'Momento de oração', cifra: 'demo-cifra.svg' },
]
const collection = () => readMockCollection('musicas', SEED_MUSICAS)

export const musicasService = {
  async list() { return isApiConfigured() ? apiRequest(API_CONFIG.endpoints.musicas) : collection() },
  async create(data) {
    if (isApiConfigured()) return apiRequest(API_CONFIG.endpoints.musicas, { method: 'POST', body: JSON.stringify(data) })
    const item = { ...data, id: newId('s'), cifra: '' }
    writeMockCollection('musicas', [item, ...collection()]); return item
  },
  async update(id, data) {
    if (isApiConfigured()) return apiRequest(`${API_CONFIG.endpoints.musicas}/${id}`, { method: 'PUT', body: JSON.stringify(data) })
    const updated = collection().map(item => item.id === id ? { ...item, ...data } : item)
    writeMockCollection('musicas', updated); return updated.find(item => item.id === id)
  },
  async remove(id) {
    if (isApiConfigured()) return apiRequest(`${API_CONFIG.endpoints.musicas}/${id}`, { method: 'DELETE' })
    writeMockCollection('musicas', collection().filter(item => item.id !== id)); return { success: true }
  },
}

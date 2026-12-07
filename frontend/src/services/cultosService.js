import { API_CONFIG, apiRequest, isApiConfigured, newId, readMockCollection, writeMockCollection } from './api.js'

const SEED_CULTOS = [
  { id: 'c01', titulo: 'Culto de Celebração', data: '2026-12-06', horario: '18:30', repertorio: [{ musicaId: 's02', musica: 'A Casa É Sua', versao: 'Casa Worship · 2019', tom: 'G', cifra: 'demo-cifra.svg' }, { musicaId: 's01', musica: 'Bondade de Deus', versao: 'Isaias Saad · 2019', tom: 'A', cifra: 'demo-cifra.svg' }, { musicaId: 's03', musica: 'Gratidão', versao: 'Fhop Music · 2021', tom: 'D', cifra: 'demo-cifra.svg' }], escala: [{ membroId: 'm02', nome: 'Lucas Almeida', funcao: 'Vocal' }, { membroId: 'm03', nome: 'Ana Beatriz Santos', funcao: 'Teclado' }, { membroId: 'm04', nome: 'Rafael Oliveira', funcao: 'Violão' }, { membroId: 'm06', nome: 'Pedro Henrique Lima', funcao: 'Bateria' }] },
  { id: 'c02', titulo: 'Culto da Família', data: '2026-12-13', horario: '18:30', repertorio: [{ musicaId: 's07', musica: 'Santo Espírito', versao: 'Laura Souguellis · 2014', tom: 'C', cifra: 'demo-cifra.svg' }, { musicaId: 's05', musica: 'Tu És + Águas Purificadoras', versao: 'Fhop Music · Medley', tom: 'E', cifra: 'demo-cifra.svg' }], escala: [{ membroId: 'm01', nome: 'Mariana Costa', funcao: 'Vocal' }, { membroId: 'm05', nome: 'Camila Ferreira', funcao: 'Vocal' }, { membroId: 'm07', nome: 'Isabela Rocha', funcao: 'Baixo' }, { membroId: 'm03', nome: 'Ana Beatriz Santos', funcao: 'Teclado' }] },
  { id: 'c03', titulo: 'Celebração de Natal', data: '2026-12-20', horario: '18:30', repertorio: [{ musicaId: 's01', musica: 'Bondade de Deus', versao: 'Isaias Saad · 2019', tom: 'A', cifra: 'demo-cifra.svg' }, { musicaId: 's06', musica: 'Pra Sempre', versao: 'Fernandinho · 2013', tom: 'G', cifra: '' }, { musicaId: 's02', musica: 'A Casa É Sua', versao: 'Casa Worship · 2019', tom: 'G', cifra: 'demo-cifra.svg' }], escala: [{ membroId: 'm02', nome: 'Lucas Almeida', funcao: 'Vocal' }, { membroId: 'm03', nome: 'Ana Beatriz Santos', funcao: 'Teclado' }, { membroId: 'm06', nome: 'Pedro Henrique Lima', funcao: 'Bateria' }, { membroId: 'm07', nome: 'Isabela Rocha', funcao: 'Baixo' }] },
  { id: 'c04', titulo: 'Vigília de Natal', data: '2026-12-24', horario: '21:00', repertorio: [{ musicaId: 's07', musica: 'Santo Espírito', versao: 'Laura Souguellis · 2014', tom: 'C', cifra: 'demo-cifra.svg' }, { musicaId: 's05', musica: 'Tu És + Águas Purificadoras', versao: 'Fhop Music · Medley', tom: 'E', cifra: 'demo-cifra.svg' }], escala: [{ membroId: 'm01', nome: 'Mariana Costa', funcao: 'Vocal' }, { membroId: 'm04', nome: 'Rafael Oliveira', funcao: 'Violão' }, { membroId: 'm05', nome: 'Camila Ferreira', funcao: 'Vocal' }] },
  { id: 'c05', titulo: 'Culto de Celebração', data: '2026-12-27', horario: '18:30', repertorio: [{ musicaId: 's03', musica: 'Gratidão', versao: 'Fhop Music · 2021', tom: 'D', cifra: 'demo-cifra.svg' }, { musicaId: 's04', musica: 'Ousado Amor', versao: 'Isaías Saad · 2018', tom: 'B', cifra: '' }, { musicaId: 's06', musica: 'Pra Sempre', versao: 'Fernandinho · 2013', tom: 'G', cifra: '' }], escala: [{ membroId: 'm02', nome: 'Lucas Almeida', funcao: 'Vocal' }, { membroId: 'm05', nome: 'Camila Ferreira', funcao: 'Vocal' }, { membroId: 'm03', nome: 'Ana Beatriz Santos', funcao: 'Teclado' }, { membroId: 'm06', nome: 'Pedro Henrique Lima', funcao: 'Bateria' }] },
  { id: 'c06', titulo: 'Primeiro Culto do Ano', data: '2027-01-03', horario: '18:30', repertorio: [{ musicaId: 's02', musica: 'A Casa É Sua', versao: 'Casa Worship · 2019', tom: 'G', cifra: 'demo-cifra.svg' }, { musicaId: 's07', musica: 'Santo Espírito', versao: 'Laura Souguellis · 2014', tom: 'C', cifra: 'demo-cifra.svg' }], escala: [{ membroId: 'm01', nome: 'Mariana Costa', funcao: 'Vocal' }, { membroId: 'm04', nome: 'Rafael Oliveira', funcao: 'Violão' }, { membroId: 'm07', nome: 'Isabela Rocha', funcao: 'Baixo' }] },
]
const collection = () => readMockCollection('cultos', SEED_CULTOS)

function formDataToMock(formData) {
  const repertorio = JSON.parse(formData.get('repertorio') || '[]')
  const escala = JSON.parse(formData.get('escala') || '[]')
  return { titulo: formData.get('titulo'), data: formData.get('data'), horario: formData.get('horario'), repertorio: repertorio.map((item, index) => ({ ...item, cifra: formData.get(`cifra_${index}`) ? 'demo-cifra.svg' : item.cifra || '' })), escala }
}

export const cultosService = {
  async list() { return isApiConfigured() ? apiRequest(API_CONFIG.endpoints.cultos) : collection().sort((a, b) => a.data.localeCompare(b.data)) },
  async get(id) {
    if (isApiConfigured()) return apiRequest(`${API_CONFIG.endpoints.cultos}/${id}`)
    return collection().find(item => item.id === id) || null
  },
  async create(formData) {
    if (isApiConfigured()) return apiRequest(API_CONFIG.endpoints.cultos, { method: 'POST', body: formData })
    const culto = { ...formDataToMock(formData), id: newId('c') }
    writeMockCollection('cultos', [...collection(), culto]); return culto
  },
  async update(id, formData) {
    if (isApiConfigured()) return apiRequest(`${API_CONFIG.endpoints.cultos}/${id}`, { method: 'PUT', body: formData })
    const updated = { ...formDataToMock(formData), id }
    writeMockCollection('cultos', collection().map(item => item.id === id ? updated : item)); return updated
  },
  async remove(id) {
    if (isApiConfigured()) return apiRequest(`${API_CONFIG.endpoints.cultos}/${id}`, { method: 'DELETE' })
    writeMockCollection('cultos', collection().filter(item => item.id !== id)); return { success: true }
  },
}

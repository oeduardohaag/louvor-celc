import { z } from 'zod'
import dayjs from 'dayjs'

const text = max => z.string().trim().min(1).max(max)
const email = z.string().trim().email().max(254).transform(value => value.toLowerCase())

export const loginSchema = z.object({ email, senha: z.string().min(1).max(128) })
export const usuarioSchema = z.object({
  nome: text(120), email, senha: z.string().min(10).max(128), lider: z.boolean().default(false),
})
export const memberSchema = z.object({
  nome: text(120), email,
  funcao: z.string().trim().min(1).max(80).default('Vocal'),
  lider: z.boolean().default(false), ativo: z.boolean().default(true),
})
export const musicSchema = z.object({
  nome: text(180), versao: z.string().trim().max(180).default(''),
  observacao: z.string().trim().max(1000).default(''),
})

const songSchema = z.object({
  musicaId: z.string().uuid(), musica: text(180), versao: z.string().max(180).default(''),
  tom: z.string().trim().max(8), cifra: z.string().max(2048).optional().default(''),
})
const scaleSchema = z.object({ membroId: z.string().uuid(), nome: text(120), funcao: text(80) })

export const cultoSchema = z.object({
  titulo: text(180),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => dayjs(value).isValid() && dayjs(value).format('YYYY-MM-DD') === value, 'Data inválida.'),
  horario: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Horário inválido.'),
  repertorio: z.array(songSchema).max(40), escala: z.array(scaleSchema).max(100),
})

export function parseJsonField(value, fallback = []) {
  if (value === undefined || value === '') return fallback
  if (Array.isArray(value)) return value
  try { return JSON.parse(value) } catch { return undefined }
}

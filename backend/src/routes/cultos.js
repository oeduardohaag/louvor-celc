import { Router } from 'express'
import multer from 'multer'
import { randomUUID } from 'node:crypto'
import { query } from '../db.js'
import { cultoSchema, parseJsonField } from '../validation.js'
import { requireLeader } from '../middleware/auth.js'

const router = Router()
const maxFileBytes = Number(process.env.MAX_UPLOAD_MB || 5) * 1024 * 1024
const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxFileBytes, files: 40 },
  fileFilter: (req, file, callback) => allowedImageTypes.has(file.mimetype) ? callback(null, true) : callback(new Error('Envie uma imagem PNG, JPEG, WebP ou GIF.')),
})
const fields = 'id, titulo, TO_CHAR(data, \'YYYY-MM-DD\') AS data, TO_CHAR(horario, \'HH24:MI\') AS horario, repertorio, escala'

function parseCulto(req) {
  const repertorio = parseJsonField(req.body.repertorio)
  const escala = parseJsonField(req.body.escala)
  if (!repertorio || !escala) return null
  return { culto: cultoSchema.parse({ ...req.body, repertorio, escala }), repertorio }
}

async function persistCifras(req, repertorio) {
  for (const file of req.files || []) {
    const match = /^cifra_(\d+)$/.exec(file.fieldname)
    const index = Number(match?.[1])
    if (!match || !repertorio[index]) continue
    const id = randomUUID()
    await query('INSERT INTO cifras (id, mime_type, dados) VALUES ($1, $2, $3)', [id, file.mimetype, file.buffer])
    repertorio[index].cifra = `/cifras/${id}`
  }
}

router.get('/', async (req, res, next) => {
  try { const { rows } = await query(`SELECT ${fields} FROM cultos ORDER BY data, horario`); res.json(rows) }
  catch (error) { next(error) }
})

router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await query(`SELECT ${fields} FROM cultos WHERE id = $1`, [req.params.id])
    if (!rows[0]) return res.status(404).json({ message: 'Culto não encontrado.' })
    res.json(rows[0])
  } catch (error) { next(error) }
})

router.post('/', requireLeader, upload.any(), async (req, res, next) => {
  try {
    const parsed = parseCulto(req)
    if (!parsed) return res.status(400).json({ message: 'Repertório e escala precisam ser listas válidas.' })
    await persistCifras(req, parsed.repertorio)
    const { rows } = await query(
      `INSERT INTO cultos (titulo, data, horario, repertorio, escala, criado_por)
       VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6) RETURNING ${fields}`,
      [parsed.culto.titulo, parsed.culto.data, parsed.culto.horario, JSON.stringify(parsed.repertorio), JSON.stringify(parsed.culto.escala), req.user.id],
    )
    res.status(201).json(rows[0])
  } catch (error) { next(error) }
})

router.put('/:id', requireLeader, upload.any(), async (req, res, next) => {
  try {
    const parsed = parseCulto(req)
    if (!parsed) return res.status(400).json({ message: 'Repertório e escala precisam ser listas válidas.' })
    await persistCifras(req, parsed.repertorio)
    const { rows } = await query(
      `UPDATE cultos SET titulo = $2, data = $3, horario = $4, repertorio = $5::jsonb,
       escala = $6::jsonb, atualizado_em = NOW() WHERE id = $1 RETURNING ${fields}`,
      [req.params.id, parsed.culto.titulo, parsed.culto.data, parsed.culto.horario, JSON.stringify(parsed.repertorio), JSON.stringify(parsed.culto.escala)],
    )
    if (!rows[0]) return res.status(404).json({ message: 'Culto não encontrado.' })
    res.json(rows[0])
  } catch (error) { next(error) }
})

router.delete('/:id', requireLeader, async (req, res, next) => {
  try {
    const result = await query('DELETE FROM cultos WHERE id = $1', [req.params.id])
    if (!result.rowCount) return res.status(404).json({ message: 'Culto não encontrado.' })
    res.json({ success: true })
  } catch (error) { next(error) }
})

export default router

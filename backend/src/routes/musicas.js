import { Router } from 'express'
import { query } from '../db.js'
import { musicSchema } from '../validation.js'
import { requireLeader } from '../middleware/auth.js'

const router = Router()
const fields = 'id, nome, versao, observacao, NULL::text AS cifra'

router.get('/', async (req, res, next) => {
  try { const { rows } = await query(`SELECT ${fields} FROM musicas ORDER BY nome`); res.json(rows) }
  catch (error) { next(error) }
})

router.post('/', requireLeader, async (req, res, next) => {
  try {
    const song = musicSchema.parse(req.body)
    const { rows } = await query(
      `INSERT INTO musicas (nome, versao, observacao) VALUES ($1, $2, $3) RETURNING ${fields}`,
      [song.nome, song.versao, song.observacao],
    )
    res.status(201).json(rows[0])
  } catch (error) { next(error) }
})

router.put('/:id', requireLeader, async (req, res, next) => {
  try {
    const song = musicSchema.partial().parse(req.body)
    const { rows } = await query(
      `UPDATE musicas SET nome = COALESCE($2, nome), versao = COALESCE($3, versao),
       observacao = COALESCE($4, observacao), atualizado_em = NOW()
       WHERE id = $1 RETURNING ${fields}`,
      [req.params.id, song.nome ?? null, song.versao ?? null, song.observacao ?? null],
    )
    if (!rows[0]) return res.status(404).json({ message: 'Música não encontrada.' })
    res.json(rows[0])
  } catch (error) { next(error) }
})

router.delete('/:id', requireLeader, async (req, res, next) => {
  try {
    const result = await query('DELETE FROM musicas WHERE id = $1', [req.params.id])
    if (!result.rowCount) return res.status(404).json({ message: 'Música não encontrada.' })
    res.json({ success: true })
  } catch (error) { next(error) }
})

export default router

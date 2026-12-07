import { Router } from 'express'
import { query } from '../db.js'
import { memberSchema } from '../validation.js'
import { requireLeader } from '../middleware/auth.js'

const router = Router()
const fields = 'id, nome, email, funcao, lider, ativo'

router.get('/', async (req, res, next) => {
  try { const { rows } = await query(`SELECT ${fields} FROM membros ORDER BY nome`); res.json(rows) }
  catch (error) { next(error) }
})

router.post('/', requireLeader, async (req, res, next) => {
  try {
    const item = memberSchema.parse(req.body)
    const { rows } = await query(
      `INSERT INTO membros (nome, email, funcao, lider, ativo) VALUES ($1, $2, $3, $4, $5) RETURNING ${fields}`,
      [item.nome, item.email, item.funcao, item.lider, item.ativo],
    )
    res.status(201).json(rows[0])
  } catch (error) { next(error) }
})

router.put('/:id', requireLeader, async (req, res, next) => {
  try {
    const item = memberSchema.partial().parse(req.body)
    const { rows } = await query(
      `UPDATE membros SET nome = COALESCE($2, nome), email = COALESCE($3, email),
       funcao = COALESCE($4, funcao), lider = COALESCE($5, lider), ativo = COALESCE($6, ativo),
       atualizado_em = NOW() WHERE id = $1 RETURNING ${fields}`,
      [req.params.id, item.nome ?? null, item.email ?? null, item.funcao ?? null, item.lider ?? null, item.ativo ?? null],
    )
    if (!rows[0]) return res.status(404).json({ message: 'Integrante não encontrado.' })
    res.json(rows[0])
  } catch (error) { next(error) }
})

router.delete('/:id', requireLeader, async (req, res, next) => {
  try {
    const result = await query('DELETE FROM membros WHERE id = $1', [req.params.id])
    if (!result.rowCount) return res.status(404).json({ message: 'Integrante não encontrado.' })
    res.json({ success: true })
  } catch (error) { next(error) }
})

export default router

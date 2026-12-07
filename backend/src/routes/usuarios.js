import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { pool, query } from '../db.js'
import { usuarioSchema } from '../validation.js'
import { requireLeader } from '../middleware/auth.js'

const router = Router()

router.get('/', requireLeader, async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT u.id, u.nome, u.email, u.lider, u.criado_em, m.funcao
         FROM usuarios u LEFT JOIN membros m ON LOWER(m.email) = LOWER(u.email)
        ORDER BY u.nome`,
    )
    res.json(rows)
  } catch (error) { next(error) }
})

router.post('/', requireLeader, async (req, res, next) => {
  const client = await pool.connect().catch(next)
  if (!client) return
  try {
    const usuario = usuarioSchema.parse(req.body)
    const senhaHash = await bcrypt.hash(usuario.senha, 12)
    await client.query('BEGIN')
    const created = await client.query(
      `INSERT INTO usuarios (nome, email, senha_hash, lider)
       VALUES ($1, $2, $3, $4) RETURNING id, nome, email, lider, criado_em`,
      [usuario.nome, usuario.email, senhaHash, usuario.lider],
    )
    await client.query(
      `INSERT INTO membros (nome, email, funcao, lider, ativo)
       VALUES ($1, $2, $3, $4, TRUE)
       ON CONFLICT (email) DO UPDATE SET nome = EXCLUDED.nome, funcao = EXCLUDED.funcao,
         lider = EXCLUDED.lider, ativo = TRUE, atualizado_em = NOW()`,
      [usuario.nome, usuario.email, usuario.lider ? 'Líder de louvor' : 'Vocal', usuario.lider],
    )
    await client.query('COMMIT')
    res.status(201).json(created.rows[0])
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    next(error)
  } finally { client.release() }
})

export default router

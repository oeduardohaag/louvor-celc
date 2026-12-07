import jwt from 'jsonwebtoken'
import { query } from '../db.js'

export const COOKIE_NAME = 'louvor_token'
export const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.COOKIE_SAME_SITE || 'lax',
  path: '/',
  maxAge: 8 * 60 * 60 * 1000,
})

export async function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) return res.status(401).json({ message: 'Faça login para continuar.' })
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const { rows } = await query(
      `SELECT u.id, u.nome, u.email, u.lider,
              m.funcao, m.ativo AS membro_ativo
         FROM usuarios u LEFT JOIN membros m ON LOWER(m.email) = LOWER(u.email)
        WHERE u.id = $1`, [payload.sub],
    )
    if (!rows[0]) return res.status(401).json({ message: 'Sessão inválida.' })
    req.user = { ...rows[0], funcao: rows[0].funcao || (rows[0].lider ? 'Líder de louvor' : 'Integrante') }
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Sua sessão expirou. Entre novamente.' })
    }
    next(error)
  }
}

export function requireLeader(req, res, next) {
  if (!req.user?.lider) return res.status(403).json({ message: 'Apenas líderes podem fazer essa alteração.' })
  next()
}

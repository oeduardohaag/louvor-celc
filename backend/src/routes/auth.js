import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import rateLimit from 'express-rate-limit'
import { query } from '../db.js'
import { loginSchema } from '../validation.js'
import { COOKIE_NAME, cookieOptions, requireAuth } from '../middleware/auth.js'

const router = Router()
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { message: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.' },
})

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { email, senha } = loginSchema.parse(req.body)
    const { rows } = await query('SELECT id, nome, email, senha_hash, lider FROM usuarios WHERE email = $1', [email])
    const user = rows[0]
    if (!user || !(await bcrypt.compare(senha, user.senha_hash))) {
      return res.status(401).json({ message: 'E-mail ou senha incorretos.' })
    }
    const token = jwt.sign({}, process.env.JWT_SECRET, {
      subject: user.id, expiresIn: process.env.JWT_EXPIRES_IN || '8h', issuer: 'louvor-celc-api',
    })
    res.cookie(COOKIE_NAME, token, cookieOptions())
    res.json({ user: { id: user.id, nome: user.nome, email: user.email, lider: user.lider, funcao: user.lider ? 'Líder de louvor' : 'Integrante' } })
  } catch (error) { next(error) }
})

router.get('/me', requireAuth, (req, res) => {
  const { id, nome, email, lider, funcao } = req.user
  res.json({ user: { id, nome, email, lider, funcao } })
})

router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined })
  res.json({ success: true })
})

export default router

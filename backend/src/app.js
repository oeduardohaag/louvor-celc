import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import authRoutes from './routes/auth.js'
import cultosRoutes from './routes/cultos.js'
import musicasRoutes from './routes/musicas.js'
import membrosRoutes from './routes/membros.js'
import usuariosRoutes from './routes/usuarios.js'
import { requireAuth } from './middleware/auth.js'
import { errorHandler, notFound } from './middleware/errors.js'
import { query } from './db.js'

export const app = express()
const origins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',').map(origin => origin.trim())

app.disable('x-powered-by')
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1)
app.use(cors({ origin(origin, callback) {
  if (!origin || origins.includes(origin)) return callback(null, true)
  callback(new Error('Origem não autorizada pelo CORS.'))
}, credentials: true }))
app.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && req.get('Origin') && !origins.includes(req.get('Origin'))) {
    return res.status(403).json({ message: 'Origem não autorizada.' })
  }
  next()
})
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.get('/health', (req, res) => res.json({ status: 'ok' }))
app.use('/auth', authRoutes)
const apiLimiter = rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false })
app.use(['/cultos', '/musicas', '/membros', '/usuarios'], apiLimiter)
app.use('/cifras', apiLimiter)
app.use('/cifras', requireAuth)
app.get('/cifras/:id', async (req, res, next) => {
  try {
    const { rows } = await query('SELECT mime_type, dados FROM cifras WHERE id = $1', [req.params.id])
    if (!rows[0]) return res.status(404).json({ message: 'Cifra não encontrada.' })
    res.type(rows[0].mime_type).set('Cache-Control', 'private, max-age=86400').send(rows[0].dados)
  } catch (error) { next(error) }
})
app.use('/cultos', requireAuth, cultosRoutes)
app.use('/musicas', requireAuth, musicasRoutes)
app.use('/membros', requireAuth, membrosRoutes)
app.use('/usuarios', requireAuth, usuariosRoutes)
app.use(notFound)
app.use(errorHandler)

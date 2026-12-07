import dotenv from 'dotenv'
import { app } from './app.js'
import { pool } from './db.js'

dotenv.config()
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('Defina JWT_SECRET com pelo menos 32 caracteres em backend/.env.')
}

const port = Number(process.env.PORT || 3000)
const server = app.listen(port, () => console.log(`API Louvor CELC disponível na porta ${port}.`))

async function shutdown() {
  server.close(async () => { await pool.end(); process.exit(0) })
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

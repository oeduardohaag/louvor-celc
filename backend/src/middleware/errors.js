import { ZodError } from 'zod'

export function notFound(req, res) {
  res.status(404).json({ message: 'Rota não encontrada.' })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error instanceof ZodError) {
    return res.status(400).json({ message: 'Revise os dados informados.', errors: error.issues.map(issue => ({ campo: issue.path.join('.'), mensagem: issue.message })) })
  }
  if (error.code === '23505') return res.status(409).json({ message: 'Já existe um cadastro com esse e-mail ou nome.' })
  if (error.code === '23503') return res.status(400).json({ message: 'Há referências inválidas nos dados enviados.' })
  if (error.code === '22P02') return res.status(400).json({ message: 'Identificador inválido.' })
  if (error.code === '42P01' || error.code === '42703') {
    console.error(`Banco sem esquema atualizado (${error.code}) em ${req.method} ${req.path}.`)
    return res.status(503).json({ message: 'As tabelas do banco ainda não estão preparadas. Execute backend/sql/schema.sql no PostgreSQL/Supabase.' })
  }
  if (['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT', '28P01', '3D000'].includes(error.code)) {
    console.error(`Falha de conexão com PostgreSQL (${error.code}). Confira DATABASE_URL, DATABASE_SSL e a disponibilidade do banco.`)
    return res.status(503).json({ message: 'Não foi possível conectar ao banco de dados. Confira DATABASE_URL e DATABASE_SSL no backend/.env.' })
  }
  if (error.message?.includes('secretOrPrivateKey')) {
    console.error('JWT_SECRET ausente ou inválido; configure uma chave aleatória de pelo menos 32 caracteres.')
    return res.status(503).json({ message: 'A autenticação não está configurada. Defina JWT_SECRET no backend/.env e reinicie a API.' })
  }
  if (error.message === 'Origem não autorizada pelo CORS.') return res.status(403).json({ message: 'Origem não autorizada.' })
  if (error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'A imagem ultrapassa o tamanho permitido.' })
  if (error.message.startsWith('Envie uma imagem')) return res.status(400).json({ message: error.message })
  console.error(error)
  res.status(500).json({ message: 'Ocorreu um erro no servidor.' })
}

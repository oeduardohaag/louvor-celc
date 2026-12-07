import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import { pool, query } from '../db.js'

dotenv.config()

const { BOOTSTRAP_ADMIN_NAME: nome, BOOTSTRAP_ADMIN_EMAIL: rawEmail, BOOTSTRAP_ADMIN_PASSWORD: senha } = process.env
if (!nome || !rawEmail || !senha || senha.length < 10) {
  console.error('Defina BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_EMAIL e BOOTSTRAP_ADMIN_PASSWORD (mínimo 10 caracteres) em backend/.env.')
  process.exitCode = 1
} else {
  try {
    const email = rawEmail.trim().toLowerCase()
    const senhaHash = await bcrypt.hash(senha, 12)
    await query(
      `INSERT INTO usuarios (nome, email, senha_hash, lider)
       VALUES ($1, $2, $3, TRUE)
       ON CONFLICT (email) DO UPDATE SET nome = EXCLUDED.nome, senha_hash = EXCLUDED.senha_hash,
         lider = TRUE, atualizado_em = NOW()`, [nome.trim(), email, senhaHash],
    )
    await query(
      `INSERT INTO membros (nome, email, funcao, lider, ativo)
       VALUES ($1, $2, 'Líder de louvor', TRUE, TRUE)
       ON CONFLICT (email) DO UPDATE SET nome = EXCLUDED.nome, lider = TRUE, ativo = TRUE,
         atualizado_em = NOW()`, [nome.trim(), email],
    )
    console.log(`Acesso de líder configurado para ${email}.`)
  } catch (error) {
    console.error('Não foi possível configurar o líder:', error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

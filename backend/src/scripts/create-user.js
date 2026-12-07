import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import { pool, query } from '../db.js'

dotenv.config()
const { NEW_USER_NAME: nome, NEW_USER_EMAIL: rawEmail, NEW_USER_PASSWORD: senha, NEW_USER_LEADER: leaderValue } = process.env
if (!nome || !rawEmail || !senha || senha.length < 10) {
  console.error('Defina NEW_USER_NAME, NEW_USER_EMAIL e NEW_USER_PASSWORD (mínimo 10 caracteres) em backend/.env.')
  process.exitCode = 1
} else {
  try {
    const email = rawEmail.trim().toLowerCase()
    const leader = leaderValue === 'true'
    const senhaHash = await bcrypt.hash(senha, 12)
    await query(
      `INSERT INTO usuarios (nome, email, senha_hash, lider) VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE SET nome = EXCLUDED.nome, senha_hash = EXCLUDED.senha_hash,
         lider = EXCLUDED.lider, atualizado_em = NOW()`, [nome.trim(), email, senhaHash, leader],
    )
    await query(
      `INSERT INTO membros (nome, email, funcao, lider, ativo) VALUES ($1, $2, $3, $4, TRUE)
       ON CONFLICT (email) DO UPDATE SET nome = EXCLUDED.nome, lider = EXCLUDED.lider, ativo = TRUE,
         atualizado_em = NOW()`, [nome.trim(), email, leader ? 'Líder de louvor' : 'Vocal', leader],
    )
    console.log(`Acesso configurado para ${email} (${leader ? 'líder' : 'integrante'}).`)
  } catch (error) {
    console.error('Não foi possível criar o acesso:', error.message)
    process.exitCode = 1
  } finally { await pool.end() }
}

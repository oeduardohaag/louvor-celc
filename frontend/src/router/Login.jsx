import { useState } from 'react'
import logo from '../assets/logo-celc.png'
import Button from '../components/ui/Button.jsx'
import Alert from '../components/ui/Alert.jsx'

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true)
    try { await onLogin({ email, senha }) }
    catch (err) { setError(err.message || 'Não foi possível entrar.') }
    finally { setLoading(false) }
  }

  return <main className="login-screen">
    <section className="login-visual"><img src={logo} alt="CELC Louvor" width="85" height="80" />
      <div>
        <p className="eyebrow">MÚSICA · SERVIÇO · COMUNHÃO</p>
        <p className="login-quote">Uma só voz,<br />um só <em>propósito.</em></p>
        <p className="login-note">Tudo o que o time de louvor precisa para preparar cada encontro com cuidado e unidade.</p>
      </div>
      <div className="login-credit">Comunidade Evangélica Luterana de Criciúma · CELC</div>
    </section>
    <section className="login-panel"><form className="login-card" onSubmit={submit}>
      <p className="eyebrow">BEM-VINDO DE VOLTA</p>
      <h1>Entrar na equipe</h1>
      <p>Acesse sua agenda, repertório e escalas.</p>
      {error && <Alert type="error" title="Não foi possível entrar">{error}</Alert>}
      <div className="login-fields">
        <div className="field">
          <label htmlFor="login-email">E-mail</label>
          <input id="login-email" className="input" type="email" autoComplete="email"
            required value={email} onChange={event => setEmail(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="login-password">Senha</label>
          <input id="login-password" className="input" type="password" autoComplete="current-password" 
          required value={senha} onChange={event => setSenha(event.target.value)} />
        </div>
      </div>
      <Button type="submit" className="login-submit" disabled={loading}>{loading ? 'Entrando…' : 'Entrar na plataforma'} 
        <span aria-hidden="true">→</span></Button>
    </form></section>
  </main>
}
import { useEffect, useState } from 'react'
import Button from '../components/ui/Button.jsx'
import Alert from '../components/ui/Alert.jsx'
import { usuariosService } from '../services/usuariosService.js'
import { apiErrorMessage } from '../services/api.js'

const emptyForm = { nome: '', email: '', senha: '', lider: false }

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState(null)

  async function refresh() {
    setLoading(true)
    try { setUsuarios(await usuariosService.list()) }
    catch (error) { setMessage({ type: 'error', text: apiErrorMessage(error) }) }
    finally { setLoading(false) }
  }

  useEffect(() => { refresh() }, [])

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      await usuariosService.create(form)
      setForm(emptyForm)
      setMessage({ type: 'success', text: 'Acesso criado. O usuário já pode entrar com o e-mail e a senha cadastrados.' })
      await refresh()
    } catch (error) { setMessage({ type: 'error', text: apiErrorMessage(error) }) }
    finally { setSaving(false) }
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">ADMINISTRAÇÃO · ACESSOS</p><h1 className="page-title">Usuários</h1><p className="page-subtitle">Crie acessos para integrantes e líderes da equipe.</p></div></div>
    {message && <Alert type={message.type} onClose={() => setMessage(null)}>{message.text}</Alert>}

    <section className="card member-form">
      <div className="section-label">Cadastrar usuário</div>
      <form onSubmit={submit}>
        <div className="form-grid modal-form-grid">
          <div className="field"><label htmlFor="user-name">Nome completo</label><input id="user-name" className="input" autoComplete="name" required maxLength={120} value={form.nome} onChange={event => setForm({ ...form, nome: event.target.value })} /></div>
          <div className="field"><label htmlFor="user-email">E-mail de acesso</label><input id="user-email" className="input" type="email" autoComplete="email" required value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></div>
          <div className="field"><label htmlFor="user-password">Senha inicial</label><input id="user-password" className="input" type="password" autoComplete="new-password" required minLength={10} maxLength={128} value={form.senha} onChange={event => setForm({ ...form, senha: event.target.value })} /><small className="muted">Use pelo menos 10 caracteres.</small></div>
        </div>
        <label className="checkbox-line"><input type="checkbox" checked={form.lider} onChange={event => setForm({ ...form, lider: event.target.checked })} /> Conceder permissão de líder</label>
        <div className="form-actions"><Button type="submit" disabled={saving}>{saving ? 'Criando acesso…' : 'Criar usuário'}</Button></div>
      </form>
    </section>

    <div className="list-header"><div><span className="section-label">Acessos cadastrados</span><p className="muted section-helper">As senhas não são exibidas e ficam armazenadas com hash.</p></div></div>
    {loading ? <div className="empty-state">Carregando usuários…</div> : usuarios.length === 0 ? <div className="empty-state">Nenhum usuário cadastrado.</div> : <div className="table-list">{usuarios.map(usuario => <article className="card table-row" key={usuario.id}><div className="row-primary"><div className="avatar">{(usuario.nome || '?').split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase()}</div><div className="row-copy"><p className="row-name">{usuario.nome}</p><p className="row-caption">{usuario.email}</p></div></div><span className={`badge ${usuario.lider ? 'gold' : 'muted-badge'}`}>{usuario.lider ? 'Líder' : 'Integrante'}</span></article>)}</div>}
  </>
}

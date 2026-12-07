import { useEffect, useMemo, useState } from 'react'
import Button from '../components/ui/Button.jsx'
import Alert from '../components/ui/Alert.jsx'
import { membrosService } from '../services/membrosService.js'
import { apiErrorMessage } from '../services/api.js'

const emptyMember = { nome: '', email: '', funcao: 'Vocal', lider: false, ativo: true }
const functions = ['Vocal','Teclado','Violão','Guitarra','Baixo','Bateria','Direção','Outro']
const initials = value => (value || '?').split(' ').map(part => part[0]).slice(0,2).join('').toUpperCase()

export default function MembrosPage({ user }) {
  const canManage = Boolean(user?.lider)
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyMember)
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  async function refresh() {
    setLoading(true)
    try { setMembers(await membrosService.list()) } catch (error) { setMessage({ type:'error', text:apiErrorMessage(error) }) }
    finally { setLoading(false) }
  }
  useEffect(() => { refresh() }, [])
  const filtered = useMemo(() => members.filter(member => `${member.nome} ${member.email} ${member.funcao}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR'))), [members, search])

  function begin(member = null) { setEditing(member?.id || 'new'); setForm(member ? { nome:member.nome, email:member.email, funcao:member.funcao, lider:Boolean(member.lider), ativo:member.ativo !== false } : emptyMember); setMessage(null) }
  async function save(event) {
    event.preventDefault(); setSaving(true); setMessage(null)
    try {
      if (editing === 'new') await membrosService.create(form)
      else await membrosService.update(editing, form)
      setEditing(null); setMessage({ type:'success', text:editing === 'new' ? 'Integrante cadastrado com sucesso.' : 'Cadastro atualizado com sucesso.' }); await refresh()
    } catch (error) { setMessage({ type:'error', text:apiErrorMessage(error) }) }
    finally { setSaving(false) }
  }
  async function remove(member) {
    if (!window.confirm(`Remover ${member.nome} da equipe?`)) return
    try { await membrosService.remove(member.id); setMessage({ type:'success', text:'Integrante removido da equipe.' }); await refresh() }
    catch (error) { setMessage({ type:'error', text:apiErrorMessage(error) }) }
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">PESSOAS · EQUIPE DE LOUVOR</p><h1 className="page-title">Integrantes</h1><p className="page-subtitle">Conheça quem serve com música em cada encontro.</p></div>{canManage && <Button onClick={() => begin()}>＋ &nbsp;Adicionar pessoa</Button>}</div>
    {message && <Alert type={message.type} onClose={() => setMessage(null)}>{message.text}</Alert>}
    {!canManage && <Alert type="info">Apenas líderes podem alterar os cadastros da equipe.</Alert>}
    <div className="member-summary"><div className="member-summary-copy"><span className="section-label">Nossa equipe</span><p>{members.length} pessoas · {members.filter(member => member.ativo !== false).length} integrantes ativos</p></div><div className="search-box"><span className="search-symbol">⌕</span><input className="input" aria-label="Buscar integrantes" placeholder="Buscar integrante…" value={search} onChange={event => setSearch(event.target.value)} /></div></div>
    {loading ? <div className="empty-state">Carregando integrantes…</div> : filtered.length === 0 ? <div className="empty-state"><div className="empty-icon">♙</div><h3>Nenhum integrante encontrado</h3><p>Ajuste a busca e tente novamente.</p></div> : <div className="member-grid">{filtered.map(member => <article className="card member-card" key={member.id}><div className="member-card-top"><div className="avatar member-avatar">{initials(member.nome)}</div><span className={`badge ${member.ativo === false ? 'muted-badge' : 'success'}`}>{member.ativo === false ? 'Inativo' : 'Ativo'}</span></div><h2>{member.nome}</h2><p className="member-email">{member.email}</p><div className="member-card-bottom"><span className="member-function">{member.funcao}</span>{member.lider && <span className="badge gold">Líder</span>}</div>{canManage && <div className="member-actions"><button className="row-action" type="button" onClick={() => begin(member)}>Editar</button><button className="row-action danger" type="button" onClick={() => remove(member)}>Excluir</button></div>}</article>)}</div>}
    {editing && canManage && <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && setEditing(null)}><section className="modal compact-modal" role="dialog" aria-modal="true" aria-labelledby="member-modal-title"><header className="modal-header"><div><p className="eyebrow">EQUIPE DE LOUVOR</p><h2 id="member-modal-title" className="modal-title">{editing === 'new' ? 'Adicionar integrante' : 'Editar integrante'}</h2></div><button type="button" className="icon-button" aria-label="Fechar" onClick={() => setEditing(null)}>×</button></header><form className="modal-body" onSubmit={save}><div className="form-grid modal-form-grid"><div className="field full-field"><label htmlFor="member-name">Nome completo</label><input id="member-name" className="input" required autoFocus value={form.nome} onChange={event => setForm({ ...form, nome:event.target.value })} placeholder="Nome e sobrenome" /></div><div className="field full-field"><label htmlFor="member-email">E-mail</label><input id="member-email" className="input" type="email" required value={form.email} onChange={event => setForm({ ...form, email:event.target.value })} placeholder="nome@email.com" /></div><div className="field"><label htmlFor="member-function">Função</label><select id="member-function" className="select" value={form.funcao} onChange={event => setForm({ ...form, funcao:event.target.value })}>{functions.map(role => <option key={role}>{role}</option>)}</select></div><div className="field"><label htmlFor="member-status">Status</label><select id="member-status" className="select" value={form.ativo ? 'ativo' : 'inativo'} onChange={event => setForm({ ...form, ativo:event.target.value === 'ativo' })}><option value="ativo">Ativo</option><option value="inativo">Inativo</option></select></div></div><label className="checkbox-line"><input type="checkbox" checked={form.lider} onChange={event => setForm({ ...form, lider:event.target.checked })} /> Tem permissão de líder</label><div className="form-actions"><Button variant="secondary" onClick={() => setEditing(null)}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Salvar integrante'}</Button></div></form></section></div>}
  </>
}
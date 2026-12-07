import { useEffect, useMemo, useState } from 'react'
import Button from '../components/ui/Button.jsx'
import Alert from '../components/ui/Alert.jsx'
import { musicasService } from '../services/musicasService.js'
import { apiErrorMessage } from '../services/api.js'

const emptySong = { nome: '', versao: '', observacao: '' }

export default function MusicasPage({ user }) {
  const canManage = Boolean(user?.lider)
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptySong)
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  async function refresh() {
    setLoading(true)
    try { setSongs(await musicasService.list()) } catch (error) { setMessage({ type: 'error', text: apiErrorMessage(error) }) }
    finally { setLoading(false) }
  }
  useEffect(() => { refresh() }, [])

  const filtered = useMemo(() => songs.filter(song => `${song.nome} ${song.versao || ''} ${song.observacao || ''}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR'))), [songs, search])
  function begin(song = null) { setEditing(song?.id || 'new'); setForm(song ? { nome: song.nome, versao: song.versao || '', observacao: song.observacao || '' } : emptySong); setMessage(null) }
  async function save(event) {
    event.preventDefault(); setSaving(true); setMessage(null)
    try {
      if (editing === 'new') await musicasService.create(form)
      else await musicasService.update(editing, form)
      setEditing(null); setMessage({ type:'success', text: editing === 'new' ? 'Música adicionada à biblioteca.' : 'Música atualizada com sucesso.' }); await refresh()
    } catch (error) { setMessage({ type:'error', text:apiErrorMessage(error) }) }
    finally { setSaving(false) }
  }
  async function remove(song) {
    if (!window.confirm(`Excluir “${song.nome}” da biblioteca?`)) return
    try { await musicasService.remove(song.id); setMessage({ type:'success', text:'Música excluída.' }); await refresh() }
    catch (error) { setMessage({ type:'error', text:apiErrorMessage(error) }) }
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">BIBLIOTECA · REPERTÓRIO</p><h1 className="page-title">Músicas</h1><p className="page-subtitle">Uma biblioteca comum para preparar cada celebração.</p></div>{canManage && <Button onClick={() => begin()}>＋ &nbsp;Adicionar música</Button>}</div>
    {message && <Alert type={message.type} onClose={() => setMessage(null)}>{message.text}</Alert>}
    <div className="library-toolbar"><div><div className="search-box"><span className="search-symbol">⌕</span><input className="input" placeholder="Buscar por música, versão ou observação…" aria-label="Buscar músicas" value={search} onChange={event => setSearch(event.target.value)} /></div></div><span className="library-count">{filtered.length} {filtered.length === 1 ? 'música' : 'músicas'}</span></div>
    {loading ? <div className="empty-state">Carregando biblioteca…</div> : filtered.length === 0 ? <div className="empty-state"><div className="empty-icon">♫</div><h3>Nenhuma música encontrada</h3><p>Experimente outra busca ou adicione uma música.</p></div> : <div className="table-list">{filtered.map((song, index) => <article className="card table-row" key={song.id}><div className="row-primary"><div className="music-index">{String(index + 1).padStart(2,'0')}</div><div className="music-note">♫</div><div className="row-copy"><p className="row-name">{song.nome}</p><p className="row-caption">{song.versao || 'Versão não informada'}{song.observacao ? ` · ${song.observacao}` : ''}</p></div></div><div className="row-actions"><span className={`badge ${song.cifra ? 'success' : 'muted-badge'}`}>{song.cifra ? 'Cifra disponível' : 'Sem cifra'}</span>{canManage && <><button className="row-action" type="button" onClick={() => begin(song)}>Editar</button><button className="row-action danger" type="button" onClick={() => remove(song)}>Excluir</button></>}</div></article>)}</div>}
    {editing && canManage && <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && setEditing(null)}><section className="modal compact-modal" role="dialog" aria-modal="true" aria-labelledby="music-modal-title"><header className="modal-header"><div><p className="eyebrow">BIBLIOTECA DE MÚSICAS</p><h2 id="music-modal-title" className="modal-title">{editing === 'new' ? 'Adicionar música' : 'Editar música'}</h2></div><button type="button" className="icon-button" aria-label="Fechar" onClick={() => setEditing(null)}>×</button></header><form className="modal-body" onSubmit={save}><div className="form-grid modal-form-grid"><div className="field full-field"><label htmlFor="music-name">Nome da música</label><input id="music-name" className="input" required autoFocus value={form.nome} onChange={event => setForm({ ...form, nome:event.target.value })} placeholder="Ex.: Graça sobre graça" /></div><div className="field"><label htmlFor="music-version">Versão / artista</label><input id="music-version" className="input" value={form.versao} onChange={event => setForm({ ...form, versao:event.target.value })} placeholder="Artista · ano" /></div><div className="field"><label htmlFor="music-notes">Observação</label><input id="music-notes" className="input" value={form.observacao} onChange={event => setForm({ ...form, observacao:event.target.value })} placeholder="Arranjo, andamento…" /></div></div><div className="form-actions"><Button variant="secondary" onClick={() => setEditing(null)}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Salvar música'}</Button></div></form></section></div>}
  </>
}
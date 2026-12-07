import { useMemo, useState } from 'react'
import { useCultos } from '../hooks/useCultos.js'
import CultoModal from '../components/modal/CultoModal.jsx'
import Button from '../components/ui/Button.jsx'
import Alert from '../components/ui/Alert.jsx'

const dateFull = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', weekday: 'long' })
const monthShort = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
const monthYear = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date()).toLocaleUpperCase('pt-BR')

export default function CultosPage({ onCreate, onEdit, user }) {
  const canManage = Boolean(user?.lider)
  const { cultos, loading, error, refresh } = useCultos()
  const [search, setSearch] = useState('')
  const [memberFilter, setMemberFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const members = useMemo(() => [...new Map(cultos.flatMap(culto => culto.escala || []).map(member => [member.membroId || member.nome, member])).values()].sort((a,b) => a.nome.localeCompare(b.nome, 'pt-BR')), [cultos])
  const filtered = useMemo(() => cultos.filter(culto => {
    const matchName = culto.titulo.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR'))
    const matchMember = !memberFilter || (culto.escala || []).some(member => member.membroId === memberFilter)
    return matchName && matchMember
  }), [cultos, search, memberFilter])
  const nextCultos = cultos.filter(culto => new Date(`${culto.data}T23:59:00`) >= new Date()).length
  const totalSongs = cultos.reduce((sum, culto) => sum + (culto.repertorio || []).length, 0)
  const memberCount = new Set(cultos.flatMap(culto => (culto.escala || []).map(member => member.membroId || member.nome))).size

  function openEditor(id) { setSelected(null); onEdit(id) }

  return <>
    <div className="page-heading"><div><p className="eyebrow">VISÃO GERAL · {monthYear}</p><h1 className="page-title">Cultos & escalas</h1><p className="page-subtitle">Repertório e equipe, em sintonia para cada encontro.</p></div>{canManage && <Button onClick={onCreate}>＋ &nbsp;Novo culto</Button>}</div>
    {error && <Alert type="error" title="Não foi possível carregar os cultos" onClose={refresh}>{error}</Alert>}
    <div className="stats-grid">
      <div className="card stat-card"><span className="stat-label">Próximos cultos</span><p className="stat-number">{nextCultos.toString().padStart(2, '0')}</p></div>
      <div className="card stat-card"><span className="stat-label">Músicas no repertório</span><p className="stat-number">{totalSongs.toString().padStart(2, '0')}</p></div>
      <div className="card stat-card"><span className="stat-label">Integrantes escalados</span><p className="stat-number">{memberCount.toString().padStart(2, '0')}</p></div>
    </div>
    <div className="list-header"><span className="section-label">Agenda da equipe</span><span className="muted inline-count">{filtered.length} {filtered.length === 1 ? 'culto' : 'cultos'}</span></div>
    <div className="filter-bar"><div className="search-box"><span className="search-symbol">⌕</span><input className="input" placeholder="Buscar culto pelo título…" aria-label="Buscar culto pelo título" value={search} onChange={event => setSearch(event.target.value)} /></div><select className="select" aria-label="Filtrar integrante escalado" value={memberFilter} onChange={event => setMemberFilter(event.target.value)}><option value="">Todos os integrantes</option>{members.map(member => <option key={member.membroId || member.nome} value={member.membroId}>{member.nome}</option>)}</select></div>
    {loading ? <div className="empty-state"><div className="empty-icon">◷</div>Carregando agenda…</div> : filtered.length === 0 ? <div className="empty-state"><div className="empty-icon">⌕</div><h3>Nenhum culto encontrado</h3><p>Ajuste a busca ou limpe os filtros.</p></div> : <div className="culto-grid">{filtered.map(culto => {
      const date = new Date(`${culto.data}T12:00:00`)
      return <article key={culto.id} className="card culto-card" onClick={() => setSelected(culto)} onKeyDown={event => event.key === 'Enter' && setSelected(culto)} tabIndex="0" role="button" aria-label={`Ver ${culto.titulo}`}>
        <div className="culto-card-top"><div className="culto-heading-layout"><div className="date-block"><strong>{date.getDate().toString().padStart(2, '0')}</strong><span>{monthShort.format(date).replace('.', '')}</span></div><div><h2 className="culto-title">{culto.titulo}</h2><div className="culto-time">◷ &nbsp;{dateFull.format(date)} · {culto.horario}</div></div></div><span className="badge gold">{(culto.repertorio || []).length} músicas</span></div>
        <div className="culto-card-meta"><span>{(culto.escala || []).length} integrantes na escala</span><div className="member-avatars">{(culto.escala || []).slice(0, 4).map((member, index) => <span className="tiny-avatar" key={`${member.membroId}-${index}`} title={member.nome}>{(member.nome || '?').split(' ').map(word => word[0]).slice(0,2).join('')}</span>)}{culto.escala?.length > 4 && <span className="tiny-avatar">+{culto.escala.length - 4}</span>}</div></div>
      </article>
    })}</div>}
    {selected && <CultoModal culto={selected} onClose={() => setSelected(null)} onEdit={() => openEditor(selected.id)} canEdit={canManage} />}
  </>
}
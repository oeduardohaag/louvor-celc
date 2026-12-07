import { useEffect, useState } from 'react'
import Button from '../components/ui/Button.jsx'
import Alert from '../components/ui/Alert.jsx'
import { cultosService } from '../services/cultosService.js'
import { musicasService } from '../services/musicasService.js'
import { membrosService } from '../services/membrosService.js'
import { apiErrorMessage } from '../services/api.js'
import { normalizeCifraUrl } from '../utils/cifraUrl.js'

const KEYS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FUNCTIONS = ['Vocal', 'Teclado', 'Violão', 'Guitarra', 'Baixo', 'Bateria', 'Direção', 'Outro']
let nextRowId = 0
const rowKey = () => `row-${++nextRowId}`
const blankSong = () => ({ _key: rowKey(), musicaId: '', musica: '', versao: '', tom: 'C', cifra: '', file: null })
const blankMember = () => ({ _key: rowKey(), membroId: '', nome: '', funcao: 'Vocal' })

export function CultoFormPage({ id, onCancel, onSaved }) {
  const editing = Boolean(id)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('18:30')
  const [songs, setSongs] = useState([blankSong()])
  const [members, setMembers] = useState([blankMember()])
  const [catalog, setCatalog] = useState([])
  const [team, setTeam] = useState([])
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let current = true
    Promise.all([musicasService.list(), membrosService.list(), editing ? cultosService.get(id) : Promise.resolve(null)]).then(([musicList, memberList, culto]) => {
      if (!current) return
      setCatalog(musicList); setTeam(memberList.filter(member => member.ativo !== false))
      if (culto) {
        setTitle(culto.titulo); setDate(culto.data); setTime(culto.horario)
        setSongs(culto.repertorio?.length ? culto.repertorio.map(song => ({ ...song, _key: rowKey(), file: null })) : [blankSong()])
        setMembers(culto.escala?.length ? culto.escala.map(member => ({ ...member, _key: rowKey() })) : [blankMember()])
      } else if (editing) setMessage({ type: 'error', text: 'Este culto não foi encontrado.' })
    }).catch(error => setMessage({ type: 'error', text: apiErrorMessage(error) })).finally(() => current && setLoading(false))
    return () => { current = false }
  }, [id, editing])

  function updateSong(index, patch) { setSongs(rows => rows.map((row, i) => i === index ? { ...row, ...patch } : row)) }
  function updateMember(index, patch) { setMembers(rows => rows.map((row, i) => i === index ? { ...row, ...patch } : row)) }
  function selectSong(index, musicId) {
    const song = catalog.find(item => item.id === musicId)
    updateSong(index, song ? { musicaId: song.id, musica: song.nome, versao: song.versao || song.observacao || '', cifra: song.cifra || '', file: null } : blankSong())
  }
  function selectMember(index, memberId) {
    const person = team.find(item => item.id === memberId)
    updateMember(index, person ? { membroId: person.id, nome: person.nome, funcao: person.funcao || 'Vocal' } : blankMember())
  }
  function selectCifra(index, file) {
    if (!file) return
    const key = songs[index]?._key
    const reader = new FileReader()
    reader.onload = () => setSongs(rows => rows.map(row => row._key === key ? { ...row, file, preview: reader.result } : row))
    reader.readAsDataURL(file)
  }
  async function submit(event) {
    event.preventDefault(); setMessage(null)

    if (!title.trim() || !date || !time)
      return setMessage({ type: 'error', text: 'Preencha o título, a data e o horário do culto.' })

    if (!songs.length || songs.some(song => !song.musicaId))
      return setMessage({ type: 'error', text: 'Selecione uma música em cada linha do repertório.' })

    if (!members.length || members.some(member => !member.membroId))
      return setMessage({ type: 'error', text: 'Selecione um integrante em cada linha da escala.' })

    setSaving(true)

    const data = new FormData()
    data.append('titulo', title.trim()); data.append('data', date); data.append('horario', time)
    data.append('repertorio', JSON.stringify(songs.map(({ file, _key, ...song }) => song)))
    data.append('escala', JSON.stringify(members.map(({ _key, ...member }) => member)))
    songs.forEach((song, index) => song.file && data.append(`cifra_${index}`, song.file))

    try {
      await (editing ? cultosService.update(id, data) : cultosService.create(data));
      onSaved(editing ? 'Culto atualizado com sucesso.' : 'Culto criado com sucesso.')
    }
    catch (error) {
      setMessage({ type: 'error', text: apiErrorMessage(error) })
    }
    finally { setSaving(false) }
  }

  return <>
    <div className="page-heading">
      <div>
        <p className="eyebrow">AGENDA · LOUVOR CELC</p>
        <h1 className="page-title">{editing ? 'Editar culto' : 'Novo culto'}</h1>
        <p className="page-subtitle">Organize os detalhes, o repertório e a equipe.</p>
      </div>
    </div>

    {message && <Alert type={message.type} title={message.type === 'error' ? 'Revise as informações' : undefined}
      onClose={() => setMessage(null)}>{message.text}</Alert>}
    {loading ? <div className="empty-state">Carregando informações do culto…</div> : <form onSubmit={submit}>

      <section className="card member-form">
        <div className="section-label">Informações do encontro</div>
        <div className="form-grid form-top-grid">
          <div className="field">
            <label htmlFor="culto-titulo">Título do culto</label>
            <input id="culto-titulo" className="input" value={title} onChange={event => setTitle(event.target.value)} placeholder="Ex.: Culto de Celebração" required />
          </div>
          <div className="field">
            <label htmlFor="culto-data">Data</label>
            <input id="culto-data" className="input" type="date" value={date} onChange={event => setDate(event.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="culto-horario">Horário</label>
            <input id="culto-horario" className="input" type="time" value={time} onChange={event => setTime(event.target.value)} required />
          </div>
        </div></section>
      <div className="list-header">
        <div>
          <span className="section-label">Repertório</span>
          <p className="muted section-helper">Defina a ordem, o tom e a cifra de cada música.</p>
        </div><Button size="small" variant="secondary" onClick={() => setSongs(rows => [...rows, blankSong()])}>Música</Button></div>
      {songs.map((song, index) => <section className="card repeat-block" key={song._key}>
        <div className="repeat-heading">
          <h2 className="repeat-title">Música {String(index + 1).padStart(2, '0')}</h2>
          {songs.length > 1 && <button type="button" className="remove-button" onClick={() => setSongs(rows => rows.filter((_, i) => i !== index))} aria-label={`Remover música ${index + 1}`}>×</button>}</div><div className="repeat-grid">
          <div className="field">
            <label htmlFor={`song-${index}`}>Música</label>
            <select id={`song-${index}`} className="select" value={song.musicaId} onChange={event => selectSong(index, event.target.value)}>
              <option value="">Selecione uma música</option>
              {catalog.map(item => <option value={item.id} key={item.id}>{item.nome}</option>)}
            </select>
          </div>
          <div className="field"><label htmlFor={`key-${index}`}>Tom</label><select id={`key-${index}`} className="select" value={song.tom} onChange={event => updateSong(index, { tom: event.target.value })}>{KEYS.map(key => <option key={key}>{key}</option>)}</select></div>
          <div className="file-field"><label className="field-label" htmlFor={`cifra-${index}`}>Cifra · imagem</label><input key={`${song._key}-${song.musicaId}`} id={`cifra-${index}`} className="file-input" type="file" accept="image/*" onChange={event => selectCifra(index, event.target.files?.[0] || null)} />{song.file && <div className="current-cifra"><img src={song.preview} alt="Prévia da nova cifra" /><span className="file-name">{song.file.name}</span></div>}{!song.file && song.cifra && <div className="current-cifra"><img src={normalizeCifraUrl(song.cifra)} alt="Prévia da cifra" /><a className="inline-link" href={normalizeCifraUrl(song.cifra)} target="_blank" rel="noreferrer">Cifra atual ↗</a></div>}</div>
        </div></section>)}
      <div className="list-header"><div><span className="section-label">Escala de louvor</span><p className="muted section-helper">Escolha o integrante e a função no encontro.</p></div><Button size="small" variant="secondary" onClick={() => setMembers(rows => [...rows, blankMember()])}>＋ Integrante</Button></div>
      {members.map((member, index) => <section className="card repeat-block" key={member._key}><div className="repeat-heading"><h2 className="repeat-title">Pessoa {String(index + 1).padStart(2, '0')}</h2>{members.length > 1 && <button type="button" className="remove-button" onClick={() => setMembers(rows => rows.filter((_, i) => i !== index))} aria-label={`Remover integrante ${index + 1}`}>×</button>}</div><div className="form-grid">
        <div className="field"><label htmlFor={`member-${index}`}>Integrante</label><select id={`member-${index}`} className="select" value={member.membroId} onChange={event => selectMember(index, event.target.value)}><option value="">Selecione uma pessoa</option>{team.map(person => <option key={person.id} value={person.id}>{person.nome} · {person.funcao}</option>)}</select></div>
        <div className="field"><label htmlFor={`function-${index}`}>Função nesta escala</label><select id={`function-${index}`} className="select" value={member.funcao} onChange={event => updateMember(index, { funcao: event.target.value })}>{FUNCTIONS.map(role => <option key={role}>{role}</option>)}</select></div>
      </div></section>)}
      <div className="form-actions"><Button variant="secondary" onClick={onCancel}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Salvando…' : editing ? 'Salvar alterações' : 'Criar culto'}</Button></div>
    </form>}
  </>
}

export default function CriarCultoPage(props) { return <CultoFormPage {...props} /> }


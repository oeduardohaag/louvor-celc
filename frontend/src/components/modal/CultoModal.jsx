import { useState } from 'react'
import { normalizeCifraUrl } from '../../utils/cifraUrl.js'
import Button from '../ui/Button.jsx'

const month = new Intl.DateTimeFormat('pt-BR', { month: 'long' })
const weekdayDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export default function CultoModal({ culto, onClose, onEdit, canEdit }) {
  const [preview, setPreview] = useState(null)
  if (!culto) return null
  const date = new Date(`${culto.data}T12:00:00`)
  const url = normalizeCifraUrl(preview?.cifra)
  const memberNames = culto.escala || []
  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="culto-modal-title">
      <header className="modal-header"><div><p className="eyebrow">{weekdayDate.format(date)}</p><h2 id="culto-modal-title" className="page-title modal-culto-title">{culto.titulo}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Fechar">×</button></header>
      <div className="modal-body">
        <div className="detail-meta"><span>◷ {culto.horario}</span><span>♫ {(culto.repertorio || []).length} músicas</span><span>♙ {memberNames.length} integrantes</span></div>
        <div className="section-label">Repertório</div>
        <div className="repertoire-list">{(culto.repertorio || []).map((song, index) => <article className="repertoire-item" key={`${song.musicaId || song.musica}-${index}`}>
          <div><p className="song-name">{String(index + 1).padStart(2, '0')} &nbsp;{song.musica || song.nome}</p><p className="song-version">{song.versao || song.observacao || 'Versão a definir'}</p>{song.cifra && <button type="button" className="link-button" onClick={() => setPreview(song)}>Ver cifra ↗</button>}</div><span className="song-key">{song.tom || '—'}</span>
        </article>)}</div>
        {preview && <div className="modal-cifra"><img src={url} alt={`Cifra de ${preview.musica || preview.nome}`} /><div className="cifra-caption"><span>{preview.musica || preview.nome} · tom {preview.tom || '—'}</span><a className="inline-link" href={url} target="_blank" rel="noreferrer">Abrir arquivo ↗</a></div></div>}
        <hr className="divider" />
        <div className="section-label">Escala de louvor</div>
        <div className="member-list">{memberNames.map((member, index) => <span className="member-chip" key={`${member.membroId || member.nome}-${index}`}><span className="avatar avatar-small">{(member.nome || '?').split(' ').map(word => word[0]).slice(0,2).join('')}</span>{member.nome}<small>{member.funcao}</small></span>)}</div>
        {canEdit && <div className="form-actions"><Button variant="secondary" onClick={onClose}>Fechar</Button><Button onClick={onEdit}>Editar culto</Button></div>}
      </div>
    </section>
  </div>
}

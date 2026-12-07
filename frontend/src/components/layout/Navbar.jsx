import logo from '../../assets/logo-navbar-celc.png'
import { CalendarDays, EighthNotes, UserGroup, UserPlus } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navItems = [
  { id: 'cultos', to: '/cultos', label: 'Cultos', icon: <CalendarDays /> },
  { id: 'musicas', to: '/musicas', label: 'Músicas', icon: <EighthNotes /> },
  { id: 'membros', to: '/membros', label: 'Membros', icon: <UserGroup /> },
  { id: 'usuarios', to: '/usuarios', label: 'Usuários', icon: <UserPlus />, adminOnly: true },
]

export default function Navbar({ user, onLogout }) {
  const initials = (user?.nome || 'Membro').split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase()
  const visibleItems = navItems.filter(item => !item.adminOnly || user?.lider)
  return <>
    <aside className="navbar">
      <img src={logo} className="brand-logo" alt="CELC Louvor" />
      <div className="nav-caption">ESPAÇO DE EQUIPE</div>
      <nav className="nav-list" aria-label="Navegação principal">
        {visibleItems.map(item => <NavLink to={item.to} end={item.id !== 'cultos'} key={item.id} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
        </NavLink>)}
      </nav>
      <div className="nav-footer">
        <div className="nav-user"><div className="avatar">{initials}</div><div className="nav-user-copy"><strong>{user?.nome || 'Integrante'}</strong><span>{user?.lider ? 'Liderança' : 'Equipe de louvor'}</span></div></div>
        <button className="logout-button" type="button" onClick={onLogout} title="Sair" aria-label="Sair">↗</button>
      </div>
    </aside>
    <nav className="mobile-menu" aria-label="Navegação móvel">
      {visibleItems.map(item => <NavLink to={item.to} end={item.id !== 'cultos'} key={item.id} className={({ isActive }) => isActive ? 'active' : ''}><span>{item.icon}</span><span>{item.label}</span></NavLink>)}
    </nav>
  </>
}

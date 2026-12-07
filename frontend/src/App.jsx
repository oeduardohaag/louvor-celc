import { lazy, Suspense, useState } from 'react'
import { Navigate, Outlet, Route, Routes, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import Navbar from './components/layout/Navbar.jsx'
import Alert from './components/ui/Alert.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
const Login = lazy(() => import('./router/Login.jsx'))
const Cultos = lazy(() => import('./router/Cultos.jsx'))
const CriarCulto = lazy(() => import('./router/CriarCulto.jsx'))
const EditarCulto = lazy(() => import('./router/EditarCulto.jsx'))
const Musicas = lazy(() => import('./router/Musicas.jsx'))
const Membros = lazy(() => import('./router/Membros.jsx'))
const Usuarios = lazy(() => import('./router/Usuarios.jsx'))

function LoadingScreen() {
  return <div className="loading-screen"><span className="loading-mark">CELC</span><span>Preparando sua equipe…</span></div>
}

function LoginRoute() {
  const { user, loading, login } = useAuth()
  if (loading) return <LoadingScreen />
  if (user) return <Navigate to="/cultos" replace />
  return <Login onLogin={login} />
}

function EditarCultoRoute(props) {
  const { id } = useParams()
  return <EditarCulto {...props} id={id} />
}

function ProtectedLayout() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const [notice, setNotice] = useState('')
  const [cultosRevision, setCultosRevision] = useState(0)

  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  function finishCulto(message) {
    setCultosRevision(value => value + 1)
    setNotice(message)
    navigate('/cultos')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return <div className="app-shell">
    <Navbar user={user} onLogout={handleLogout} />
    <main className="workspace"><div className="main-content">
      {notice && <div className="toast-space"><Alert type="success" onClose={() => setNotice('')}>{notice}</Alert></div>}
      <Outlet context={{ user, finishCulto, clearNotice: () => setNotice(''), cultosRevision }} />
    </div></main>
  </div>
}

function CultosRoute() {
  const { user, cultosRevision, clearNotice } = useOutletContext()
  const navigate = useNavigate()
  return <Cultos key={cultosRevision} user={user} onCreate={() => { clearNotice(); navigate('/cultos/novo') }} onEdit={id => navigate(`/cultos/${id}/editar`)} />
}

function CultoFormRoute({ editing = false }) {
  const { finishCulto } = useOutletContext()
  const navigate = useNavigate()
  return editing
    ? <EditarCultoRoute onCancel={() => navigate('/cultos')} onSaved={finishCulto} />
    : <CriarCulto onCancel={() => navigate('/cultos')} onSaved={finishCulto} />
}

function MusicasRoute() {
  const { user } = useOutletContext()
  return <Musicas user={user} />
}

function MembrosRoute() {
  const { user } = useOutletContext()
  return <Membros user={user} />
}

function UsuariosRoute() {
  const { user } = useOutletContext()
  if (!user?.lider) return <Navigate to="/cultos" replace />
  return <Usuarios />
}

function AppRoutes() {
  const { user } = useAuth()
  return <Suspense fallback={<LoadingScreen />}><Routes>
    <Route path="/login" element={<LoginRoute />} />
    <Route element={<ProtectedLayout />}>
      <Route index element={<Navigate to={user ? '/cultos' : '/login'} replace />} />
      <Route path="cultos" element={<CultosRoute />} />
      <Route path="cultos/novo" element={<CultoFormRoute />} />
      <Route path="cultos/:id/editar" element={<CultoFormRoute editing />} />
      <Route path="musicas" element={<MusicasRoute />} />
      <Route path="membros" element={<MembrosRoute />} />
      <Route path="usuarios" element={<UsuariosRoute />} />
    </Route>
    <Route path="*" element={<Navigate to={user ? '/cultos' : '/login'} replace />} />
  </Routes></Suspense>
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>
}

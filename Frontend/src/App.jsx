import { useState, useEffect } from 'react'
import axios from 'axios'
import Navbar from './components/Navbar'
import Cartelera from './components/Cartelera'
import AdminPeliculas from './components/AdminPeliculas'
import AdminFunciones from './components/AdminFunciones'
import ComprarTiquetes from './components/ComprarTiquetes'
import ValidarTiquete from './components/ValidarTiquete'
import AdminDashboard from './components/AdminDashboard'
import Login from './components/Login'
// API produccion
const API = 'https://bonesfilms-production.up.railway.app'
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === 'localhost'
    ? 'http://localhost:3500/api'
    : 'https://bonesfilms-production.up.railway.app/api')
replace(/\/$/, '')


export default function App() {
  const [view, setView] = useState('cartelera')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    const savedUser = localStorage.getItem('user')
    if (savedUser && token) {
      setUser(JSON.parse(savedUser))
    }
  }, [token])

  const handleLogin = (newToken, newUser) => {
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
    setView('cartelera')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    setView('cartelera')
  }

  // Interceptor para añadir token a peticiones
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    } else {
      delete axios.defaults.headers.common['Authorization']
    }
  }, [token])

  const renderView = () => {
    const isAdmin = user?.rol === 'admin'

    switch (view) {
      case 'cartelera':
        return <Cartelera api={API} onBuyClick={() => setView('comprar')} />
      case 'comprar':
        return <ComprarTiquetes api={API} />
      case 'validar':
        return <ValidarTiquete api={API} />
      case 'login':
        return <Login api={API} onLogin={handleLogin} />
      
      // Vistas protegidas (Admin)
      case 'admin-peliculas':
        return isAdmin ? <AdminPeliculas api={API} /> : <Cartelera api={API} />
      case 'admin-funciones':
        return isAdmin ? <AdminFunciones api={API} /> : <Cartelera api={API} />
      case 'admin-dashboard':
        return isAdmin ? <AdminDashboard api={API} /> : <Cartelera api={API} />
      
      default:
        return <Cartelera api={API} />
    }
  }

  return (
    <div className="app">
      <Navbar view={view} setView={setView} user={user} onLogout={handleLogout} />
      <div className="main-content">
        {renderView()}
      </div>
      <footer>
        <div className="footer-logo">BONES<span>FILMS</span></div>
        <p>© 2026 BONESFILMS — SENA ADSO</p>
      </footer>
    </div>
  )
}

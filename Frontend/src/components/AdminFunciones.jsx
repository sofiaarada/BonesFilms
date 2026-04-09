import { useState, useEffect } from 'react'
import axios from 'axios'

export default function AdminFunciones({ api }) {
  const [funciones, setFunciones] = useState([])
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showAutoForm, setShowAutoForm] = useState(false)
  const [msg, setMsg] = useState(null)
  const [form, setForm] = useState({
    peliculas_id: '', fecha: '', hora: '', precio: ''
  })
  const [autoForm, setAutoForm] = useState({
    fecha: '', peliculas_ids: [], precio_base: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const headers = { Authorization: `Bearer ${token}` }
      const [funcRes, movRes] = await Promise.all([
        axios.get(`${api}/funciones`),
        axios.get(`${api}/peliculas`)
      ])
      setFunciones(funcRes.data.funciones || [])
      setMovies(movRes.data.peliculas || [])
    } catch { }
    finally { setLoading(false) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post(`${api}/funciones`, {
        peliculas_id: parseInt(form.peliculas_id),
        fecha: form.fecha,
        hora: form.hora + ':00',
        precio: parseFloat(form.precio)
      })
      setMsg('Función creada con 150 asientos inicializados')
      setForm({ peliculas_id: '', fecha: '', hora: '', precio: '' })
      setShowForm(false)
      loadData()
      setTimeout(() => setMsg(null), 4000)
    } catch (err) {
      setMsg(`Error: ${err.response?.data?.error || err.message}`)
      setTimeout(() => setMsg(null), 5000)
    }
  }

  const handleAutoSubmit = async (e) => {
    e.preventDefault()
    if (autoForm.peliculas_ids.length === 0) return alert('Selecciona al menos una película')
    
    try {
      setLoading(true)
      await axios.post(`${api}/funciones/auto-generar`, {
        fecha: autoForm.fecha,
        peliculas_ids: autoForm.peliculas_ids.map(id => parseInt(id)),
        precio_base: parseFloat(autoForm.precio_base)
      })
      setMsg(`¡Éxito! Funciones generadas a partir de las 12:00 PM`)
      setAutoForm({ fecha: '', peliculas_ids: [], precio_base: '' })
      setShowAutoForm(false)
      loadData()
      setTimeout(() => setMsg(null), 4000)
    } catch (err) {
      setMsg(`Error: ${err.response?.data?.error || err.message}`)
      setLoading(false)
      setTimeout(() => setMsg(null), 5000)
    }
  }

  const toggleMovieSelection = (id) => {
    const fresh = [...autoForm.peliculas_ids]
    const idx = fresh.indexOf(id)
    if (idx > -1) fresh.splice(idx, 1)
    else fresh.push(id)
    setAutoForm({ ...autoForm, peliculas_ids: fresh })
  }

  const handleCancel = async (id) => {
    if (!confirm('¿Cancelar esta función?')) return
    try {
      await axios.delete(`${api}/funciones/${id}`)
      setMsg('Función cancelada')
      loadData()
      setTimeout(() => setMsg(null), 3000)
    } catch (err) {
      setMsg(`Error: ${err.response?.data?.error || err.message}`)
    }
  }

  const formatDate = (d) => {
    const date = new Date(d)
    return date.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })
  }

  const formatTime = (t) => {
    if (!t) return ''
    return t.slice(0, 5)
  }

  return (
    <div>
      <div className="page-header">
        <h1>PROGRAMACIÓN DE <span>FUNCIONES</span></h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn-ghost" onClick={() => { setShowAutoForm(!showAutoForm); setShowForm(false) }}>
             ⚡ Auto-generar Día
          </button>
          <button className="btn-primary" onClick={() => { setShowForm(!showForm); setShowAutoForm(false) }}>
            {showForm ? '✕ Cancelar' : '+ Nueva Función Individual'}
          </button>
        </div>
      </div>

      <div className="section">
        {msg && (
          <div className={msg.startsWith('Error') ? 'error-banner' : 'success-banner'}>
            {msg}
          </div>
        )}

        {/* FORMULARIO AUTOMÁTICO */}
        {showAutoForm && (
          <form onSubmit={handleAutoSubmit} style={{
            background: 'var(--card)', padding: 32, borderRadius: 12,
            border: '2px dashed var(--red-glow)', marginBottom: 32,
            animation: 'fadeUp 0.3s ease'
          }}>
            <h3 style={{ color: 'var(--red)', marginBottom: 12 }}>⚡ GENERACIÓN AUTOMÁTICA</h3>
            <p style={{ fontSize: 13, marginBottom: 24, color: 'var(--muted)' }}>
              El sistema programará las películas seleccionadas una tras otra empezando a las 12:00 PM.
            </p>

            <div className="form-row">
              <div className="form-group">
                <label>Día a programar *</label>
                <input
                  className="form-input"
                  type="date"
                  value={autoForm.fecha}
                  onChange={e => setAutoForm({ ...autoForm, fecha: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Precio Base *</label>
                <input
                  className="form-input"
                  type="number"
                  value={autoForm.precio_base}
                  onChange={e => setAutoForm({ ...autoForm, precio_base: e.target.value })}
                  placeholder="Precio para silla Normal"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Selecciona Películas (en orden de aparición) *</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginTop: 12 }}>
                {movies.map(m => (
                  <div 
                    key={m.id} 
                    onClick={() => toggleMovieSelection(m.id)}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 8,
                      background: autoForm.peliculas_ids.includes(m.id) ? 'var(--red)' : 'rgba(255,255,255,0.05)',
                      cursor: 'pointer',
                      border: '1px solid',
                      borderColor: autoForm.peliculas_ids.includes(m.id) ? 'var(--red)' : 'var(--border)',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ fontWeight: 'bold', fontSize: 14 }}>{m.titulo}</div>
                    <div style={{ fontSize: 11, opacity: 0.7 }}>{m.duracion} min</div>
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: 16 }}>
              Generar Horarios Automáticos
            </button>
          </form>
        )}

        {/* FORMULARIO INDIVIDUAL */}
        {showForm && (
          <form onSubmit={handleSubmit} style={{
            background: 'var(--card)', padding: 32, borderRadius: 12,
            border: '1px solid var(--border)', marginBottom: 32,
            animation: 'fadeUp 0.3s ease'
          }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, letterSpacing: 1, marginBottom: 24 }}>
              NUEVA FUNCIÓN
            </h3>

            <div className="form-group">
              <label>Película *</label>
              <select
                className="form-input"
                value={form.peliculas_id}
                onChange={e => setForm({ ...form, peliculas_id: e.target.value })}
                required
              >
                <option value="">Seleccionar película...</option>
                {movies.map(m => (
                  <option key={m.id} value={m.id}>{m.titulo} ({m.duracion} min)</option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Fecha *</label>
                <input
                  className="form-input"
                  type="date"
                  value={form.fecha}
                  onChange={e => setForm({ ...form, fecha: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Hora *</label>
                <input
                  className="form-input"
                  type="time"
                  value={form.hora}
                  onChange={e => setForm({ ...form, hora: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Precio del tiquete (COP) *</label>
              <input
                className="form-input"
                type="number"
                min="1000"
                step="500"
                value={form.precio}
                onChange={e => setForm({ ...form, precio: e.target.value })}
                placeholder="15000"
                required
              />
            </div>

            <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
              ℹ️ Al crear la función se inicializarán automáticamente 150 asientos (15 filas × 10 columnas).
              El sistema validará que no existan traslapes de horario.
            </p>

            <button type="submit" className="btn-primary">Crear Función</button>
          </form>
        )}

        {/* LISTA DE FUNCIONES */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
            <div className="loading-spinner" style={{ marginBottom: 16 }}></div>
            <p>Cargando funciones...</p>
          </div>
        ) : funciones.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <h3>SIN FUNCIONES</h3>
            <p>No hay funciones programadas. Crea una nueva para comenzar.</p>
          </div>
        ) : (
          <div className="showtime-list">
            {funciones.map(f => (
              <div key={f.id} className="showtime-card" style={{ cursor: 'default' }}>
                <div className="showtime-card-info">
                  <div className="showtime-date">
                    <div className="day">{new Date(f.fecha).getDate()}</div>
                    <div className="month">{new Date(f.fecha).toLocaleDateString('es-CO', { month: 'short' })}</div>
                  </div>
                  <div className="showtime-details">
                    <h4>{f.pelicula_titulo}</h4>
                    <p>
                      🕐 {formatTime(f.hora)} - {formatTime(f.hora_fin)} 
                      &nbsp;|&nbsp; 💺 {f.asientos_disponibles}/150 disponibles
                      &nbsp;|&nbsp; ID: {f.id}
                    </p>
                    <div className="occupancy-bar" style={{ width: 200, marginTop: 8 }}>
                      <div
                        className={`occupancy-fill ${
                          ((150 - f.asientos_disponibles) / 150) > 0.8 ? 'full' :
                          ((150 - f.asientos_disponibles) / 150) > 0.5 ? 'high' : ''
                        }`}
                        style={{ width: `${((150 - f.asientos_disponibles) / 150) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div className="showtime-price">${Number(f.precio).toLocaleString()}</div>
                  <button
                    className="btn-ghost btn-small btn-danger"
                    onClick={() => handleCancel(f.id)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

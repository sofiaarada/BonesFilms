import { useState, useEffect } from 'react'
import axios from 'axios'

export default function AdminPeliculas({ api }) {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState(null)
  const [form, setForm] = useState({
    titulo: '', genero: '', duracion: '', clasificacion: '', descripcion: '', imagen_url: ''
  })

  useEffect(() => { loadMovies() }, [])

  const loadMovies = async () => {
    try {
      setLoading(true)
      const res = await axios.get(`${api}/peliculas`)
      setMovies(res.data.peliculas || [])
    } catch { setMovies([]) }
    finally { setLoading(false) }
  }

  const resetForm = () => {
    setForm({ titulo: '', genero: '', duracion: '', clasificacion: '', descripcion: '', imagen_url: '' })
    setEditing(null)
    setShowForm(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editing) {
        await axios.put(`${api}/peliculas/${editing}`, { ...form, estado: 'activa' })
        setMsg('Película actualizada correctamente')
      } else {
        await axios.post(`${api}/peliculas`, form)
        setMsg('Película creada correctamente')
      }
      resetForm()
      loadMovies()
      setTimeout(() => setMsg(null), 3000)
    } catch (err) {
      setMsg(`Error: ${err.response?.data?.error || err.message}`)
    }
  }

  const handleEdit = (movie) => {
    setForm({
      titulo: movie.titulo,
      genero: movie.genero,
      duracion: movie.duracion,
      clasificacion: movie.clasificacion,
      descripcion: movie.descripcion || '',
      imagen_url: movie.imagen_url || ''
    })
    setEditing(movie.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar esta película?')) return
    try {
      await axios.delete(`${api}/peliculas/${id}`)
      setMsg('Película eliminada')
      loadMovies()
      setTimeout(() => setMsg(null), 3000)
    } catch (err) {
      setMsg(`Error: ${err.response?.data?.error || err.message}`)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>GESTIÓN DE <span>PELÍCULAS</span></h1>
        <button className="btn-primary" onClick={() => {
          if (showForm) resetForm()
          else setShowForm(true)
        }}>
          {showForm ? '✕ Cancelar' : '+ Nueva Película'}
        </button>
      </div>

      <div className="section">
        {msg && (
          <div className={msg.startsWith('Error') ? 'error-banner' : 'success-banner'}>
            {msg}
          </div>
        )}

        {/* FORMULARIO */}
        {showForm && (
          <form onSubmit={handleSubmit} style={{ 
            background: 'var(--card)', padding: 32, borderRadius: 12, 
            border: '1px solid var(--border)', marginBottom: 32,
            animation: 'fadeUp 0.3s ease'
          }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, letterSpacing: 1, marginBottom: 24 }}>
              {editing ? 'EDITAR PELÍCULA' : 'NUEVA PELÍCULA'}
            </h3>
            
            <div className="form-row">
              <div className="form-group">
                <label>Título *</label>
                <input
                  className="form-input"
                  value={form.titulo}
                  onChange={e => setForm({ ...form, titulo: e.target.value })}
                  placeholder="Nombre de la película"
                  required
                />
              </div>
              <div className="form-group">
                <label>Género *</label>
                <select
                  className="form-input"
                  value={form.genero}
                  onChange={e => setForm({ ...form, genero: e.target.value })}
                  required
                >
                  <option value="">Seleccionar...</option>
                  <option value="Acción">Acción</option>
                  <option value="Aventura">Aventura</option>
                  <option value="Ciencia Ficción">Ciencia Ficción</option>
                  <option value="Comedia">Comedia</option>
                  <option value="Drama">Drama</option>
                  <option value="Fantasía">Fantasía</option>
                  <option value="Terror">Terror</option>
                  <option value="Romance">Romance</option>
                  <option value="Animación">Animación</option>
                  <option value="Documental">Documental</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Duración (minutos) *</label>
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  value={form.duracion}
                  onChange={e => setForm({ ...form, duracion: e.target.value })}
                  placeholder="120"
                  required
                />
              </div>
              <div className="form-group">
                <label>Clasificación *</label>
                <select
                  className="form-input"
                  value={form.clasificacion}
                  onChange={e => setForm({ ...form, clasificacion: e.target.value })}
                  required
                >
                  <option value="">Seleccionar...</option>
                  <option value="G">G - Todo público</option>
                  <option value="PG">PG - Guía parental</option>
                  <option value="PG-13">PG-13 - Mayores de 13</option>
                  <option value="R">R - Restringida</option>
                  <option value="NC-17">NC-17 - Solo adultos</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Descripción</label>
              <textarea
                className="form-input"
                value={form.descripcion}
                onChange={e => setForm({ ...form, descripcion: e.target.value })}
                placeholder="Sinopsis de la película..."
              />
            </div>

            <div className="form-group">
              <label>URL de imagen (poster)</label>
              <input
                className="form-input"
                value={form.imagen_url}
                onChange={e => setForm({ ...form, imagen_url: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <button type="submit" className="btn-primary">
              {editing ? 'Guardar Cambios' : 'Crear Película'}
            </button>
          </form>
        )}

        {/* TABLA */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
            <div className="loading-spinner" style={{ marginBottom: 16 }}></div>
            <p>Cargando películas...</p>
          </div>
        ) : movies.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎬</div>
            <h3>SIN PELÍCULAS</h3>
            <p>Aún no hay películas registradas en el sistema.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Título</th>
                  <th>Género</th>
                  <th>Duración</th>
                  <th>Clasificación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {movies.map(m => (
                  <tr key={m.id}>
                    <td style={{ color: 'var(--muted)' }}>{m.id}</td>
                    <td style={{ fontWeight: 500 }}>{m.titulo}</td>
                    <td><span className="badge badge-red">{m.genero}</span></td>
                    <td>{m.duracion} min</td>
                    <td><span className="badge">{m.clasificacion}</span></td>
                    <td className="actions">
                      <button onClick={() => handleEdit(m)}>✏️ Editar</button>
                      <button className="btn-delete" onClick={() => handleDelete(m.id)}>🗑️ Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

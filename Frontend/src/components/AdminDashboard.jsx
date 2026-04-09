import { useState, useEffect } from 'react'
import axios from 'axios'

export default function AdminDashboard({ api }) {
  const [dashboard, setDashboard] = useState(null)
  const [occupancy, setOccupancy] = useState([])
  const [salesByMovie, setSalesByMovie] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadAll() }, [])

  const loadAll = async () => {
    try {
      setLoading(true)
      const [dashRes, occRes, salesRes] = await Promise.all([
        axios.get(`${api}/admin/dashboard`),
        axios.get(`${api}/admin/ocupacion`),
        axios.get(`${api}/admin/ventas/por-pelicula`)
      ])
      setDashboard(dashRes.data.resumen)
      setOccupancy(occRes.data.funciones || [])
      setSalesByMovie(salesRes.data.ventas_por_pelicula || [])
    } catch { }
    finally { setLoading(false) }
  }

  if (loading) {
    return (
      <div>
        <div className="page-header"><h1>PANEL <span>ADMINISTRATIVO</span></h1></div>
        <div className="section" style={{ textAlign: 'center', padding: 80 }}>
          <div className="loading-spinner" style={{ marginBottom: 16 }}></div>
          <p style={{ color: 'var(--muted)' }}>Cargando datos...</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <h1>PANEL <span>ADMINISTRATIVO</span></h1>
        <button className="btn-ghost btn-small" onClick={loadAll}>↻ Actualizar</button>
      </div>

      <div className="section">
        {/* ESTADÍSTICAS */}
        {dashboard && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Películas Activas</div>
              <div className="stat-value">{dashboard.peliculas_activas}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Funciones Activas</div>
              <div className="stat-value">{dashboard.funciones_activas}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Tickets Vendidos</div>
              <div className="stat-value green">{dashboard.tickets_vendidos}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Ingresos Totales</div>
              <div className="stat-value red">
                ${Number(dashboard.ingresos_totales).toLocaleString()}
              </div>
            </div>
          </div>
        )}

        {/* OCUPACIÓN DE SALA */}
        <div style={{ marginBottom: 48 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: 1, marginBottom: 20 }}>
            OCUPACIÓN DE <span style={{ color: 'var(--red)' }}>SALA</span>
          </h3>

          {occupancy.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>No hay funciones con asientos registrados.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Película</th>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Ocupados</th>
                    <th>Disponibles</th>
                    <th>Ocupación</th>
                  </tr>
                </thead>
                <tbody>
                  {occupancy.map(f => (
                    <tr key={f.id}>
                      <td style={{ fontWeight: 500 }}>{f.pelicula_titulo}</td>
                      <td>{new Date(f.fecha).toLocaleDateString('es-CO')}</td>
                      <td>{f.hora?.slice(0, 5)}</td>
                      <td>{f.ocupados}</td>
                      <td>{f.disponibles}</td>
                      <td style={{ minWidth: 160 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="occupancy-bar" style={{ flex: 1 }}>
                            <div
                              className={`occupancy-fill ${
                                f.porcentaje_ocupacion > 80 ? 'full' :
                                f.porcentaje_ocupacion > 50 ? 'high' : ''
                              }`}
                              style={{ width: `${f.porcentaje_ocupacion}%` }}
                            />
                          </div>
                          <span style={{ fontSize: 13, color: 'var(--text-secondary)', minWidth: 40 }}>
                            {f.porcentaje_ocupacion}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* VENTAS POR PELÍCULA */}
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: 1, marginBottom: 20 }}>
            VENTAS POR <span style={{ color: 'var(--red)' }}>PELÍCULA</span>
          </h3>

          {salesByMovie.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>No hay datos de ventas aún.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Película</th>
                    <th>Género</th>
                    <th>Funciones</th>
                    <th>Tickets Vendidos</th>
                    <th>Ingresos</th>
                  </tr>
                </thead>
                <tbody>
                  {salesByMovie.map(s => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 500 }}>{s.titulo}</td>
                      <td><span className="badge badge-red">{s.genero}</span></td>
                      <td>{s.total_funciones}</td>
                      <td>{s.total_tickets_vendidos}</td>
                      <td style={{ color: 'var(--green)', fontWeight: 600 }}>
                        ${Number(s.ingresos_totales).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

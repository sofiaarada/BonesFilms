import { useState, useEffect, useRef } from 'react'
import axios from 'axios'

export default function ComprarTiquetes({ api }) {
  const [movies, setMovies] = useState([])
  const [funciones, setFunciones] = useState([])
  const [seats, setSeats] = useState(null)
  const [seatStats, setSeatStats] = useState({ disponibles: 0, ocupados: 0 })
  const [selectedMovie, setSelectedMovie] = useState('')
  const [selectedFuncion, setSelectedFuncion] = useState(null)
  const [selectedSeats, setSelectedSeats] = useState([])
  const [loading, setLoading] = useState(false)
  const [purchasing, setPurchasing] = useState(false)
  const [result, setResult] = useState(null)
  const [msg, setMsg] = useState(null)
  
  const resultRef = useRef(null)

  useEffect(() => { loadMovies() }, [])
  
  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [result])

  const loadMovies = async () => {
    try {
      const res = await axios.get(`${api}/peliculas`)
      setMovies(res.data.peliculas || [])
    } catch { }
  }

  const loadFunciones = async (movieId) => {
    setSelectedMovie(movieId)
    setSelectedFuncion(null)
    setSeats(null)
    setSelectedSeats([])
    setResult(null)
    if (!movieId) { setFunciones([]); return }
    try {
      const res = await axios.get(`${api}/funciones?peliculas_id=${movieId}`)
      setFunciones(res.data.funciones || [])
    } catch { setFunciones([]) }
  }

  const loadSeats = async (funcion) => {
    setSelectedFuncion(funcion)
    setSelectedSeats([])
    setResult(null)
    setLoading(true)
    try {
      const res = await axios.get(`${api}/asientos/${funcion.id}/grid`)
      setSeats(res.data.grid)
      setSeatStats({ disponibles: res.data.disponibles, ocupados: res.data.ocupados })
    } catch (err) {
      setMsg(`Error cargando asientos: ${err.message}`)
    }
    setLoading(false)
  }

  const toggleSeat = (seatLabel) => {
    setSelectedSeats(prev =>
      prev.includes(seatLabel)
        ? prev.filter(s => s !== seatLabel)
        : [...prev, seatLabel]
    )
  }

const handlePurchase = async () => {
    if (selectedSeats.length === 0 || !selectedFuncion) return
    setPurchasing(true)
    try {
        const res = await axios.post(`${api}/tickets`, {
            funciones_id: selectedFuncion.id,
            asientos: selectedSeats
        })
        setResult(res.data)        // ✅ primero guarda el resultado
        setSelectedSeats([])       // ✅ limpia selección
        // ❌ elimina el loadSeats de aquí
    } catch (err) {
        setMsg(`Error: ${err.response?.data?.error || err.message}`)
        setTimeout(() => setMsg(null), 5000)
    }
    setPurchasing(false)
}

  const formatTime = (t) => t ? t.slice(0, 5) : ''
  const rows = 'ABCDEFGHIJKLMNO'.split('')

  return (
    <div>
      <div className="page-header">
        <h1>COMPRAR <span>TIQUETES</span></h1>
      </div>

      <div className="section">
        {msg && <div className="error-banner">⚠️ {msg}</div>}

        {/* PASO 1: Seleccionar película */}
        <div className="form-group" style={{ marginBottom: 24 }}>
          <label>1. Seleccionar Película</label>
          <select
            className="form-input"
            value={selectedMovie}
            onChange={e => loadFunciones(e.target.value)}
          >
            <option value="">-- Elige una película --</option>
            {movies.map(m => (
              <option key={m.id} value={m.id}>{m.titulo} ({m.duracion} min - {m.clasificacion})</option>
            ))}
          </select>
        </div>

        {/* PASO 2: Seleccionar función */}
        {funciones.length > 0 && (
          <div style={{ marginBottom: 32 }}>
            <label style={{ 
              display: 'block', fontSize: 12, fontWeight: 500, letterSpacing: 1,
              textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 12 
            }}>
              2. Seleccionar Función
            </label>
            <div className="showtime-list">
              {funciones.map(f => (
                <div
                  key={f.id}
                  className="showtime-card"
                  style={{
                    borderColor: selectedFuncion?.id === f.id ? 'var(--green)' : undefined,
                    background: selectedFuncion?.id === f.id ? 'var(--green-glow)' : undefined
                  }}
                  onClick={() => loadSeats(f)}
                >
                  <div className="showtime-card-info">
                    <div className="showtime-date">
                      <div className="day">{new Date(f.fecha).getDate()}</div>
                      <div className="month">{new Date(f.fecha).toLocaleDateString('es-CO', { month: 'short' })}</div>
                    </div>
                    <div className="showtime-details">
                      <h4>{formatTime(f.hora)} - {formatTime(f.hora_fin)}</h4>
                      <p>💺 {f.asientos_disponibles} asientos disponibles</p>
                    </div>
                  </div>
                  <div className="showtime-price">${Number(f.precio).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedMovie && funciones.length === 0 && (
          <div className="empty-state" style={{ padding: '40px 20px' }}>
            <div className="empty-icon">📅</div>
            <h3>SIN FUNCIONES</h3>
            <p>No hay funciones programadas para esta película.</p>
          </div>
        )}

        {/* PASO 3: Grid de asientos */}
        {seats && selectedFuncion && (
          <>
            <label style={{
              display: 'block', fontSize: 12, fontWeight: 500, letterSpacing: 1,
              textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 12
            }}>
              3. Seleccionar Asientos
            </label>

            <div className="seat-grid-container" style={{
              background: 'var(--card)', borderRadius: 12, border: '1px solid var(--border)'
            }}>
              <div className="screen"></div>
              <div className="screen-label">PANTALLA</div>

              <div className="seat-grid">
                {rows.map(row => (
                  <div key={row} className="seat-row">
                    <div className="seat-row-label">{row}</div>
                    {Array.from({ length: 10 }, (_, i) => {
                      const num = i + 1
                      const label = `${row}${num}`
                      const seatData = seats[row]?.[i]
                      const isOccupied = seatData && seatData.estado !== 'disponible'
                      const isSelected = selectedSeats.includes(label)
                      const tipo = seatData?.tipo || 'normal'

                      return (
                        <div
                          key={label}
                          className={`seat ${tipo} ${isOccupied ? 'seat-occupied' : ''} ${isSelected ? 'seat-selected' : ''}`}
                          onClick={() => {
                            if (!isOccupied) toggleSeat(label)
                          }}
                          title={`${label} (${tipo.toUpperCase()}) - ${isOccupied ? 'Ocupado' : isSelected ? 'Seleccionado' : 'Disponible'}`}
                        >
                          {num}
                        </div>
                      )
                    })}
                    <div className="seat-row-label">{row}</div>
                  </div>
                ))}
              </div>

              <div className="legend" style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 16 }}>
                <div className="legend-item">
                  <div className="legend-dot normal" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid #444' }}></div>
                  <span>Normal (Base)</span>
                </div>
                <div className="legend-item">
                  <div className="legend-dot preferencial" style={{ background: 'rgba(0,150,255,0.2)', border: '1px solid #0096ff' }}></div>
                  <span>Pref. (+25%)</span>
                </div>
                <div className="legend-item">
                  <div className="legend-dot vip" style={{ background: 'rgba(255,215,0,0.2)', border: '1px solid #ffd700' }}></div>
                  <span>VIP (+50%)</span>
                </div>
                <div className="legend-item">
                   <div className="seat-legend-box occupied" style={{ width: 14, height: 14 }}></div> Ocupado
                </div>
              </div>
            </div>

            {/* RESUMEN DE COMPRA */}
            {selectedSeats.length > 0 && (() => {
              const base = Number(selectedFuncion.precio);
              let totalCalculado = 0;
              const desglose = selectedSeats.map(lbl => {
                const r = lbl[0];
                const c = parseInt(lbl.slice(1)) - 1;
                const sData = seats[r][c];
                let p = base;
                if (sData.tipo === 'preferencial') p = base * 1.25;
                if (sData.tipo === 'vip') p = base * 1.5;
                totalCalculado += p;
                return { label: lbl, tipo: sData.tipo, precio: p };
              });

              return (
                <div className="purchase-summary" style={{ animation: 'fadeUp 0.3s ease' }}>
                  <h3>RESUMEN DE COMPRA</h3>
                  <div className="purchase-line">
                    <span>Película</span>
                    <span>{selectedFuncion.pelicula_titulo}</span>
                  </div>
                  <div className="purchase-line">
                    <span>Función</span>
                    <span>{new Date(selectedFuncion.fecha).toLocaleDateString('es-CO')} - {formatTime(selectedFuncion.hora)}</span>
                  </div>
                  
                  <div style={{ margin: '16px 0', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                    <label style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase' }}>Desglose de Asientos</label>
                    {desglose.map(item => (
                      <div key={item.label} className="purchase-line" style={{ fontSize: 13, marginBottom: 4 }}>
                        <span>Asiento {item.label} <span className={`price-tag ${item.tipo}`}>{item.tipo}</span></span>
                        <span>${item.precio.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  <div className="purchase-total">
                    <span>TOTAL</span>
                    <span style={{ color: 'var(--green)' }}>
                      ${totalCalculado.toLocaleString()}
                    </span>
                  </div>

                  <button
                    className="btn-primary btn-success"
                    style={{ width: '100%', marginTop: 20, justifyContent: 'center' }}
                    onClick={handlePurchase}
                    disabled={purchasing}
                  >
                    {purchasing ? (
                      <><div className="loading-spinner"></div> Procesando...</>
                    ) : (
                      `Confirmar Compra — $${totalCalculado.toLocaleString()}`
                    )}
                  </button>
                </div>
              );
            })()}
          </>
        )}

        {/* RESULTADO DE COMPRA */}
        {result && (
          <div ref={resultRef} style={{ marginTop: 32, animation: 'fadeUp 0.4s ease' }}>
            <div className="success-banner" style={{ fontSize: 16, fontWeight: 500 }}>
              ✅ ¡Compra exitosa! Se generaron {result.total_tickets} tiquete(s)
            </div>
            {result.tickets.map(t => (
              <div key={t.id} className="ticket-card">
                <img src={t.qr_code} alt="QR" className="ticket-qr" />
                <div className="ticket-info">
                  <h4>{selectedFuncion.pelicula_titulo}</h4>
                  <p>
                    Asiento: <strong>{t.asiento}</strong> 
                    <span className={`price-tag ${t.tipo}`} style={{ verticalAlign: 'middle', marginLeft: 10 }}>{t.tipo}</span>
                  </p>
                  <p>
                    Código: <span className="ticket-code">{t.codigo}</span> &nbsp;|&nbsp;
                    Valor: ${Number(t.valor).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

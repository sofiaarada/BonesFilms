import { useState } from 'react'
import axios from 'axios'

export default function ValidarTiquete({ api }) {
  const [codigo, setCodigo] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleValidate = async (e) => {
    e.preventDefault()
    if (!codigo.trim()) return

    setLoading(true)
    setResult(null)

    try {
      const res = await axios.post(`${api}/tickets/validar`, {
        codigo: codigo.trim().toUpperCase()
      })
      setResult(res.data)
    } catch (err) {
      setResult({
        valido: false,
        estado: 'invalido',
        mensaje: err.response?.data?.mensaje || err.response?.data?.error || 'Error de conexión'
      })
    }

    setLoading(false)
  }

  const getResultClass = () => {
    if (!result) return ''
    if (result.valido) return 'valid'
    if (result.estado === 'usado') return 'used'
    return 'invalid'
  }

  const getIcon = () => {
    if (!result) return ''
    if (result.valido) return '✅'
    if (result.estado === 'usado') return '⚠️'
    return '❌'
  }

  return (
    <div>
      <div className="page-header">
        <h1>VALIDAR <span>TIQUETE</span></h1>
      </div>

      <div className="section">
        <div className="validation-container">
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 32, lineHeight: 1.7 }}>
            Ingresa o escanea el código del tiquete para verificar su estado. 
            Si el tiquete es válido, se marcará automáticamente como usado.
          </p>

          <form onSubmit={handleValidate}>
            <div className="validation-input-group">
              <input
                className="form-input"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                placeholder="Ingresa el código del tiquete (ej: A1B2C3D4)"
                maxLength={8}
                style={{ 
                  fontFamily: 'monospace', 
                  fontSize: 18, 
                  letterSpacing: 4,
                  textAlign: 'center',
                  textTransform: 'uppercase'
                }}
              />
              <button 
                type="submit" 
                className="btn-primary"
                disabled={loading || !codigo.trim()}
              >
                {loading ? <div className="loading-spinner"></div> : 'Validar'}
              </button>
            </div>
          </form>

          {/* RESULTADO */}
          {result && (
            <div className={`validation-result ${getResultClass()}`}>
              <div className="validation-icon">{getIcon()}</div>
              <div className="validation-status">
                {result.valido ? 'ACCESO PERMITIDO' : 
                 result.estado === 'usado' ? 'TIQUETE YA USADO' : 'TIQUETE INVÁLIDO'}
              </div>
              <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0' }}>{result.mensaje}</p>

              {result.detalles && (
                <div className="validation-details">
                  <p>🎬 <strong>{result.detalles.pelicula}</strong></p>
                  <p>💺 Asiento: <strong>{result.detalles.asiento}</strong></p>
                  <p>📅 {new Date(result.detalles.fecha).toLocaleDateString('es-CO')} a las {result.detalles.hora?.slice(0, 5)}</p>
                </div>
              )}
            </div>
          )}

          {/* INSTRUCCIONES */}
          <div style={{ 
            marginTop: 48, padding: 24, borderRadius: 12, 
            border: '1px solid var(--border)', background: 'var(--card)' 
          }}>
            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 18, letterSpacing: 1, marginBottom: 12 }}>
              ESTADOS DEL TIQUETE
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 20 }}>✅</span>
                <div>
                  <strong style={{ color: 'var(--green)' }}>Válido</strong>
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}> — El tiquete es válido y se marca como usado</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 20 }}>⚠️</span>
                <div>
                  <strong style={{ color: 'var(--amber)' }}>Usado</strong>
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}> — El tiquete ya fue utilizado anteriormente</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 20 }}>❌</span>
                <div>
                  <strong style={{ color: '#ef4444' }}>Inválido</strong>
                  <span style={{ color: 'var(--muted)', fontSize: 13 }}> — El código no existe o fue cancelado</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

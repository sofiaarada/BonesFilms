import { useState } from 'react'
import axios from 'axios'

export default function Login({ api, onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
    telefono: '',
    documento: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (isRegister) {
        await axios.post(`${api}/auth/register`, form)
        setIsRegister(false)
        setError('✅ Registro exitoso. Por favor inicia sesión.')
        setForm({ ...form, password: '' })
      } else {
        const res = await axios.post(`${api}/auth/login`, {
          email: form.email,
          password: form.password
        })
        onLogin(res.data.token, res.data.user)
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="section" style={{ display: 'flex', justifyContent: 'center', padding: '80px 20px' }}>
      <div className="stat-card" style={{ width: '100%', maxWidth: '400px', animation: 'fadeUp 0.4s ease' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', textAlign: 'center', marginBottom: '8px' }}>
          {isRegister ? 'CREAR CUENTA' : 'INICIAR SESIÓN'}
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '14px', marginBottom: '32px' }}>
          {isRegister ? 'Únete a BONESFILMS hoy' : 'Bienvenido de nuevo cinéfilo'}
        </p>

        {error && (
          <div className={error.includes('exitoso') ? 'success-banner' : 'error-banner'} style={{ marginBottom: '24px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label>Nombre Completo</label>
              <input
                className="form-input"
                type="text"
                required
                value={form.nombre}
                onChange={e => setForm({ ...form, nombre: e.target.value })}
              />
            </div>
          )}

          <div className="form-group">
            <label>Correo Electrónico</label>
            <input
              className="form-input"
              type="email"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <input
              className="form-input"
              type="password"
              required
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
          </div>

          {isRegister && (
            <div className="form-row">
              <div className="form-group">
                <label>Teléfono</label>
                <input
                  className="form-input"
                  type="text"
                  value={form.telefono}
                  onChange={e => setForm({ ...form, telefono: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Documento</label>
                <input
                  className="form-input"
                  type="text"
                  value={form.documento}
                  onChange={e => setForm({ ...form, documento: e.target.value })}
                />
              </div>
            </div>
          )}

          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '12px' }} disabled={loading}>
            {loading ? <div className="loading-spinner"></div> : (isRegister ? 'Registrarse' : 'Entrar')}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '14px' }}>
          {isRegister ? (
            <p>¿Ya tienes cuenta? <button className="btn-link" style={{ color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setIsRegister(false)}>Inicia sesión</button></p>
          ) : (
            <p>¿No tienes cuenta? <button className="btn-link" style={{ color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setIsRegister(true)}>Regístrate</button></p>
          )}
        </div>
      </div>
    </div>
  )
}

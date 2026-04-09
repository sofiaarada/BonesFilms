export default function Navbar({ view, setView, user, onLogout }) {
  const isAdmin = user?.rol === 'admin';

  return (
    <nav className="navbar">
      <div className="logo" onClick={() => setView('cartelera')}>
        BONES<span>FILMS</span>
      </div>
      <ul className="nav-links">
        <li>
          <button
            className={`nav-link ${view === 'cartelera' ? 'active' : ''}`}
            onClick={() => setView('cartelera')}
          >
            Cartelera
          </button>
        </li>
        <li>
          <button
            className={`nav-link ${view === 'comprar' ? 'active' : ''}`}
            onClick={() => setView('comprar')}
          >
            Comprar Tiquetes
          </button>
        </li>
        <li>
          <button
            className={`nav-link ${view === 'validar' ? 'active' : ''}`}
            onClick={() => setView('validar')}
          >
            Validar Tiquete
          </button>
        </li>

        {/* Vistas de Administrador */}
        {isAdmin && (
          <>
            <li>
              <button
                className={`nav-link ${view === 'admin-dashboard' ? 'active' : ''}`}
                onClick={() => setView('admin-dashboard')}
              >
                Panel Admin
              </button>
            </li>
            <li>
              <button
                className={`nav-link ${view === 'admin-peliculas' ? 'active' : ''}`}
                onClick={() => setView('admin-peliculas')}
              >
                Películas
              </button>
            </li>
            <li>
              <button
                className={`nav-link ${view === 'admin-funciones' ? 'active' : ''}`}
                onClick={() => setView('admin-funciones')}
              >
                Funciones
              </button>
            </li>
          </>
        )}

        {/* Login / Perfil */}
        <li>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '12px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Hola, <strong>{user.nombre}</strong> <span style={{fontSize: '10px', verticalAlign: 'middle'}}>({user.rol})</span>
              </span>
              <button className="nav-btn btn-danger" onClick={onLogout}>
                Salir
              </button>
            </div>
          ) : (
            <button
              className={`nav-btn ${view === 'login' ? 'active' : ''}`}
              onClick={() => setView('login')}
            >
              Iniciar Sesión
            </button>
          )}
        </li>
      </ul>
    </nav>
  )
}

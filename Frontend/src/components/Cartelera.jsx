import { useState, useEffect } from 'react'
import axios from 'axios'
import MovieCard from './MovieCard'
import MovieModal from './MovieModal'

export default function Cartelera({ api, onBuyClick }) {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    loadMovies()
  }, [])

  const loadMovies = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await axios.get(`${api}/peliculas`, { timeout: 10000 })
      setMovies(res.data.peliculas || [])
    } catch (err) {
      setError(`No se puede conectar al servidor en ${api}. ¿Está corriendo el Backend?`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="film-strip">
          {[...Array(40)].map((_, i) => <div key={i} className="film-hole"></div>)}
        </div>
        <div className="hero-content">
          <span className="hero-tag">Cartelera 2026</span>
          <h1>EL CINE<br /><em>QUE VIVES</em></h1>
          <p>Compra tus tiquetes en línea, elige tus asientos y disfruta la mejor experiencia cinematográfica.</p>
          <div className="hero-actions">
            <a href="#cartelera" className="btn-primary">Ver Cartelera</a>
          </div>
        </div>
      </section>

      {/* CARTELERA */}
      <section id="cartelera" className="section">
        <div className="section-header">
          <h2 className="section-title">EN <span>CARTELERA</span></h2>
        </div>

        {error && <div className="error-banner">⚠️ <span>{error}</span></div>}

        {loading && (
          <div className="movies-grid">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="movie-card skeleton-card">
                <div className="skeleton-poster"></div>
                <div className="skeleton-info">
                  <div className="skeleton-title"></div>
                  <div className="skeleton-meta"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && movies.length === 0 && !error && (
          <div className="empty-state">
            <div className="empty-icon">🎬</div>
            <h3>SIN PELÍCULAS AÚN</h3>
            <p>El administrador aún no ha publicado películas en cartelera.</p>
          </div>
        )}

        {!loading && movies.length > 0 && (
          <div className="movies-grid">
            {movies.map((movie, i) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                index={i}
                onClick={() => {
                  setSelectedMovie(movie)
                  setShowModal(true)
                }}
              />
            ))}
          </div>
        )}
      </section>

      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          isOpen={showModal}
          onClose={() => {
            setShowModal(false)
            setTimeout(() => setSelectedMovie(null), 300)
          }}
          onBuy={onBuyClick}
        />
      )}
    </>
  )
}

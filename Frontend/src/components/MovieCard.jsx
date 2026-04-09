import React from 'react'

export default function MovieCard({ movie, index, onClick }) {
  return (
    <div 
      className="movie-card" 
      style={{ animationDelay: `${index * 0.08}s` }}
      onClick={onClick}
    >
      {movie.imagen_url ? (
        <img 
          src={movie.imagen_url} 
          alt={movie.titulo}
          className="movie-poster"
          onError={(e) => {
            e.target.style.display = 'none'
            e.target.nextElementSibling.style.display = 'flex'
          }}
        />
      ) : null}
      
      <div 
        className="movie-poster-placeholder"
        style={{ display: movie.imagen_url ? 'none' : 'flex' }}
      >
        <div className="poster-icon">🎞️</div>
      </div>

      <div className="movie-info">
        <div className="movie-title">{movie.titulo}</div>
        <div className="movie-meta">
          <span className="badge badge-red">{movie.genero || 'General'}</span>
          <span className="badge">{movie.clasificacion || 'ATP'}</span>
          <span className="duration">{movie.duracion} min</span>
        </div>
        {movie.descripcion && (
          <div className="movie-desc">{movie.descripcion}</div>
        )}
      </div>
    </div>
  )
}

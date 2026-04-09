export default function MovieModal({ movie, isOpen, onClose, onBuy }) {
  return (
    <div className={`modal-overlay ${isOpen ? 'active' : ''}`} onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <div className="modal-genre">{movie.genero || 'General'}</div>
        <h2>{movie.titulo}</h2>
        <div className="modal-meta">
          <span>⏱ {movie.duracion} min</span>
          <span>🎭 {movie.clasificacion || 'ATP'}</span>
        </div>
        <p>{movie.descripcion || 'Sin descripción disponible.'}</p>
        <button className="btn-primary" onClick={() => onBuy && onBuy(movie)}>
          Comprar Tiquete
        </button>
      </div>
    </div>
  )
}

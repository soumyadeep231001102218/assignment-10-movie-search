import { Calendar, Clock, Film, Heart, Star, X } from 'lucide-react';

export default function MovieDetailsModal({
  movie,
  loading,
  isFavorite,
  onToggleFavorite,
  onClose,
}) {
  if (!movie && !loading) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="details-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="btn"
          style={{ position: 'absolute', top: 14, right: 14, padding: 8, zIndex: 5 }}
          onClick={onClose}
          aria-label="Close details"
        >
          <X size={18} />
        </button>

        {loading || !movie ? (
          <div style={{ gridColumn: '1 / -1', padding: 48, textAlign: 'center' }}>
            Loading full movie details...
          </div>
        ) : (
          <>
            <div style={{ background: '#0f172a', minHeight: 360 }}>
              {movie.Poster && movie.Poster !== 'N/A' ? (
                <img
                  src={movie.Poster}
                  alt={movie.Title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              ) : (
                <div
                  className="poster-fallback"
                  style={{
                    background: `linear-gradient(155deg, ${movie.accent || '#4f46e5'} 0%, #090b10 92%)`,
                  }}
                >
                  <Film size={28} />
                  <div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{movie.Title}</div>
                    <div style={{ opacity: 0.8, marginTop: 6 }}>{movie.Year}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="details-body">
              <div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                  <span className="type-badge">{movie.Type}</span>
                  {movie.Rated && <span className="type-badge">{movie.Rated}</span>}
                  {movie.Genre && <span className="type-badge">{movie.Genre}</span>}
                </div>
                <h2 style={{ margin: 0, fontSize: '1.6rem' }}>{movie.Title}</h2>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 14,
                    color: 'var(--text-muted)',
                    fontSize: '0.84rem',
                    marginTop: 8,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={14} /> {movie.Released || movie.Year}
                  </span>
                  {movie.Runtime && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Clock size={14} /> {movie.Runtime}
                    </span>
                  )}
                  {movie.imdbRating && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        color: 'var(--gold)',
                        fontWeight: 700,
                      }}
                    >
                      <Star size={14} fill="currentColor" /> IMDb {movie.imdbRating}
                    </span>
                  )}
                </div>
              </div>

              {movie.Ratings && movie.Ratings.length > 0 && (
                <div className="ratings-grid">
                  {movie.Ratings.map((r) => (
                    <div key={r.Source} className="rating-box">
                      <small>{r.Source.replace('Internet Movie Database', 'IMDb')}</small>
                      <strong>{r.Value}</strong>
                    </div>
                  ))}
                </div>
              )}

              <p style={{ margin: 0, color: '#cbd5e1', lineHeight: 1.65, fontSize: '0.93rem' }}>
                {movie.Plot}
              </p>

              <div style={{ fontSize: '0.85rem', display: 'grid', gap: 6, color: 'var(--text-muted)' }}>
                {movie.Director && (
                  <div>
                    <strong style={{ color: 'var(--text)' }}>Director:</strong> {movie.Director}
                  </div>
                )}
                {movie.Actors && (
                  <div>
                    <strong style={{ color: 'var(--text)' }}>Cast:</strong> {movie.Actors}
                  </div>
                )}
                {movie.Awards && movie.Awards !== 'N/A' && (
                  <div>
                    <strong style={{ color: 'var(--text)' }}>Awards:</strong> {movie.Awards}
                  </div>
                )}
                {movie.BoxOffice && movie.BoxOffice !== 'N/A' && (
                  <div>
                    <strong style={{ color: 'var(--text)' }}>Box Office:</strong> {movie.BoxOffice}
                  </div>
                )}
              </div>

              <div style={{ marginTop: 'auto', paddingTop: 10 }}>
                <button
                  type="button"
                  className={`btn ${isFavorite ? 'btn-primary' : ''}`}
                  onClick={() => onToggleFavorite(movie)}
                >
                  <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                  {isFavorite ? 'Saved in Favorites' : 'Add to Favorites'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

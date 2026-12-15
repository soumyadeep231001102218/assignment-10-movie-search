import { useState } from 'react';
import { Film, Heart, Star } from 'lucide-react';

export default function MovieCard({
  movie,
  isFavorite,
  onToggleFavorite,
  onSelectMovie,
}) {
  const [imgBroken, setImgBroken] = useState(false);
  const hasPoster = movie.Poster && movie.Poster !== 'N/A' && !imgBroken;
  const accent = movie.accent || '#4f46e5';

  return (
    <article className="movie-card">
      <div className="poster-box" onClick={() => onSelectMovie(movie)}>
        {hasPoster ? (
          <img
            src={movie.Poster}
            alt={`${movie.Title} poster`}
            loading="lazy"
            onError={() => setImgBroken(true)}
          />
        ) : (
          <div
            className="poster-fallback"
            style={{
              background: `linear-gradient(155deg, ${accent} 0%, #0f172a 88%)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.85 }}>
              <Film size={20} />
              <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{movie.Year}</span>
            </div>
            <div>
              <div className="poster-fallback-title">{movie.Title}</div>
              {movie.Genre && (
                <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: 6 }}>
                  {movie.Genre}
                </div>
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          className={`fav-float ${isFavorite ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(movie);
          }}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="movie-info">
        <h3 className="movie-title" onClick={() => onSelectMovie(movie)}>
          {movie.Title}
        </h3>
        <div className="movie-meta">
          <span>{movie.Year}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {movie.imdbRating && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#f59e0b', fontWeight: 700 }}>
                <Star size={12} fill="currentColor" /> {movie.imdbRating}
              </span>
            )}
            <span className="type-badge">{movie.Type}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

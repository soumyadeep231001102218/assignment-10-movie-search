import { useEffect, useState } from 'react';
import { Clapperboard, Heart, KeyRound, Search } from 'lucide-react';
import {
  fetchMovieDetails,
  getSavedOmdbKey,
  saveOmdbKey,
  searchMovies,
} from './api/omdbApi';
import FavoritesDrawer from './components/FavoritesDrawer';
import MovieCard from './components/MovieCard';
import MovieDetailsModal from './components/MovieDetailsModal';
import Pagination from './components/Pagination';
import { useDebounce } from './hooks/useDebounce';

const FAVORITES_KEY = 'cinevault_favorites_v1';
const QUICK_QUERIES = ['Inception', 'Dune', 'Batman', 'Spider', 'Breaking', 'Matrix'];

export default function App() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 450);
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [apiKey, setApiKey] = useState(getSavedOmdbKey);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [keyDraft, setKeyDraft] = useState(apiKey);

  const [movies, setMovies] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [sourceMode, setSourceMode] = useState('demo');

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, typeFilter, apiKey]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function runSearch() {
      setLoading(true);
      setError('');
      try {
        const res = await searchMovies({
          query: debouncedQuery,
          type: typeFilter,
          page,
          apiKey,
          signal: controller.signal,
        });
        if (!active) return;
        setMovies(res.results);
        setTotalResults(res.totalResults);
        setSourceMode(res.source);
        setNotice(res.notice);
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (!active) return;
        setError(err?.message || 'Failed to fetch movies.');
      } finally {
        if (active) setLoading(false);
      }
    }

    runSearch();
    return () => {
      active = false;
      controller.abort();
    };
  }, [debouncedQuery, typeFilter, page, apiKey]);

  const handleSelectMovie = async (movie) => {
    setDetailsLoading(true);
    setSelectedMovie(movie);
    try {
      const res = await fetchMovieDetails({ imdbID: movie.imdbID, apiKey });
      setSelectedMovie({ ...movie, ...res.movie });
    } catch {
      // keep card summary if full lookup fails
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleToggleFavorite = (movie) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.imdbID === movie.imdbID);
      if (exists) {
        return prev.filter((item) => item.imdbID !== movie.imdbID);
      }
      return [movie, ...prev];
    });
  };

  const handleSaveApiKey = (e) => {
    e.preventDefault();
    saveOmdbKey(keyDraft);
    setApiKey(keyDraft.trim());
    setShowKeyInput(false);
  };

  const isFavorite = (id) => favorites.some((f) => f.imdbID === id);

  return (
    <div className="app-container">
      <header className="hero-header">
        <div className="brand">
          <div className="brand-badge">
            <Clapperboard size={22} />
          </div>
          <div>
            <h1>CineVault Movie Explorer</h1>
            <p>
              OMDb API Search • 450ms Debounce + AbortController • Ratings &amp; Favorites
            </p>
          </div>
        </div>

        <div className="header-controls">
          <button
            type="button"
            className="btn"
            onClick={() => setShowKeyInput((v) => !v)}
          >
            <KeyRound size={15} />
            {apiKey ? 'OMDb Key Configured' : 'Set OMDb API Key'}
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setFavoritesOpen(true)}
          >
            <Heart size={16} fill="currentColor" />
            Favorites ({favorites.length})
          </button>
        </div>
      </header>

      {showKeyInput && (
        <form
          onSubmit={handleSaveApiKey}
          className="search-panel"
          style={{ marginBottom: 16 }}
        >
          <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Enter a free OMDb API key from{' '}
            <a
              href="https://www.omdbapi.com/apikey.aspx"
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--sky)' }}
            >
              omdbapi.com/apikey.aspx
            </a>{' '}
            (leave blank to use the built-in offline movie catalog).
          </div>
          <div className="search-row">
            <input
              className="input"
              style={{ flex: 1 }}
              type="text"
              placeholder="Paste your OMDb API key..."
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Save Key
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setKeyDraft('');
                saveOmdbKey('');
                setApiKey('');
                setShowKeyInput(false);
              }}
            >
              Use Built-in Catalog
            </button>
          </div>
        </form>
      )}

      <section className="search-panel" aria-label="Movie Search Controls">
        <div className="search-row">
          <div className="search-input-wrap">
            <Search size={18} />
            <input
              aria-label="Search movies"
              className="input"
              type="text"
              placeholder="Search movies or series (debounced at 450ms)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter by media type"
            className="select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="movie">Movies</option>
            <option value="series">TV Series</option>
          </select>
        </div>

        <div className="sub-bar">
          <div className="chip-row">
            <span>Quick search:</span>
            {QUICK_QUERIES.map((term) => (
              <button
                key={term}
                type="button"
                className="chip"
                onClick={() => setQuery(term)}
              >
                {term}
              </button>
            ))}
            {query && (
              <button type="button" className="chip" onClick={() => setQuery('')}>
                Clear
              </button>
            )}
          </div>

          <span>
            Source: <strong>{sourceMode === 'omdb' ? 'Live OMDb API' : 'Built-in Catalog'}</strong>{' '}
            • Debounced query: <code>{debouncedQuery || '(featured)'}</code>
          </span>
        </div>
      </section>

      {notice && (
        <div className="notice-banner">
          <span>{notice}</span>
          {!apiKey && (
            <button
              type="button"
              className="btn"
              style={{ padding: '5px 10px', fontSize: '0.78rem' }}
              onClick={() => setShowKeyInput(true)}
            >
              Add OMDb Key
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="state-box">Searching catalog...</div>
      ) : error ? (
        <div className="state-box" style={{ color: '#fda4af' }}>
          {error}
        </div>
      ) : movies.length === 0 ? (
        <div className="state-box">
          No titles matched your search. Try another keyword or media type.
        </div>
      ) : (
        <>
          <main className="movie-grid">
            {movies.map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
                isFavorite={isFavorite(movie.imdbID)}
                onToggleFavorite={handleToggleFavorite}
                onSelectMovie={handleSelectMovie}
              />
            ))}
          </main>

          <Pagination
            page={page}
            totalResults={totalResults}
            pageSize={10}
            onPageChange={setPage}
          />
        </>
      )}

      <MovieDetailsModal
        movie={selectedMovie}
        loading={detailsLoading}
        isFavorite={selectedMovie ? isFavorite(selectedMovie.imdbID) : false}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setSelectedMovie(null)}
      />

      <FavoritesDrawer
        isOpen={favoritesOpen}
        favorites={favorites}
        onClose={() => setFavoritesOpen(false)}
        onSelectFavorite={handleSelectMovie}
        onRemoveFavorite={handleToggleFavorite}
      />
    </div>
  );
}

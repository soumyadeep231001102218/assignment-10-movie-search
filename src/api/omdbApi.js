import { DEMO_MOVIES } from '../data/demoMovies';

const OMDB_URL = 'https://www.omdbapi.com/';
const PAGE_SIZE = 10;

export function getSavedOmdbKey() {
  return (
    localStorage.getItem('cinevault_omdb_key') ||
    import.meta.env.VITE_OMDB_API_KEY ||
    ''
  ).trim();
}

export function saveOmdbKey(key) {
  if (!key.trim()) {
    localStorage.removeItem('cinevault_omdb_key');
  } else {
    localStorage.setItem('cinevault_omdb_key', key.trim());
  }
}

function searchDemoCatalog(query, type, page) {
  const q = query.trim().toLowerCase();
  const filtered = DEMO_MOVIES.filter((movie) => {
    if (type && type !== 'all' && movie.Type !== type) return false;
    if (!q) return true;
    return `${movie.Title} ${movie.Genre} ${movie.Director} ${movie.Actors} ${movie.Year}`
      .toLowerCase()
      .includes(q);
  });

  const start = (page - 1) * PAGE_SIZE;
  const results = filtered.slice(start, start + PAGE_SIZE);

  return {
    results,
    totalResults: filtered.length,
    source: 'demo',
    notice:
      'Showing built-in movie catalog. Add a free OMDb API key above to query the full live OMDb database.',
  };
}

export async function searchMovies({ query, type = 'all', page = 1, apiKey, signal }) {
  const trimmedKey = (apiKey || '').trim();
  const cleanQuery = query.trim() || 'Inception';

  if (trimmedKey) {
    const params = new URLSearchParams({
      apikey: trimmedKey,
      s: cleanQuery,
      page: String(page),
    });
    if (type && type !== 'all') {
      params.set('type', type);
    }

    const res = await fetch(`${OMDB_URL}?${params.toString()}`, { signal });
    const data = await res.json();

    if (data.Response === 'True') {
      return {
        results: data.Search || [],
        totalResults: Number(data.totalResults) || 0,
        source: 'omdb',
        notice: '',
      };
    }

    // If the user explicitly supplied a key and OMDb says movie not found, surface clean empty state
    if (data.Error === 'Movie not found!' || data.Error === 'Too many results.') {
      return {
        results: [],
        totalResults: 0,
        source: 'omdb',
        notice: data.Error,
      };
    }

    // Invalid key -> gracefully fall back to demo catalog while surfacing reason
    const fallback = searchDemoCatalog(query, type, page);
    return {
      ...fallback,
      notice: `OMDb API returned "${data.Error || 'Unauthorized'}". Showing built-in catalog instead.`,
    };
  }

  return searchDemoCatalog(query, type, page);
}

export async function fetchMovieDetails({ imdbID, apiKey, signal }) {
  const trimmedKey = (apiKey || '').trim();

  if (trimmedKey) {
    const params = new URLSearchParams({
      apikey: trimmedKey,
      i: imdbID,
      plot: 'full',
    });
    const res = await fetch(`${OMDB_URL}?${params.toString()}`, { signal });
    const data = await res.json();
    if (data.Response === 'True') {
      return { movie: data, source: 'omdb' };
    }
  }

  const demoMatch = DEMO_MOVIES.find((m) => m.imdbID === imdbID);
  if (demoMatch) {
    return { movie: demoMatch, source: 'demo' };
  }

  throw new Error('Movie details unavailable.');
}

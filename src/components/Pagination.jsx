import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalResults, pageSize = 10, onPageChange }) {
  const totalPages = Math.ceil(totalResults / pageSize);
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Search results pagination">
      <button
        type="button"
        className="btn"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft size={16} /> Prev
      </button>

      <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', padding: '0 8px' }}>
        Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalResults} results)
      </span>

      <button
        type="button"
        className="btn"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next <ChevronRight size={16} />
      </button>
    </nav>
  );
}

import { Film, Trash2, X } from 'lucide-react';

export default function FavoritesDrawer({
  isOpen,
  favorites,
  onClose,
  onSelectFavorite,
  onRemoveFavorite,
}) {
  if (!isOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
            Favorite Movies ({favorites.length})
          </h2>
          <button type="button" className="btn" onClick={onClose} style={{ padding: 7 }}>
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          Click any saved title below to inspect its ratings and full details.
        </p>

        {favorites.length === 0 ? (
          <div className="state-box" style={{ padding: 36 }}>
            No favorites yet. Tap the heart icon on any movie card to save it here.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {favorites.map((fav) => (
              <div
                key={fav.imdbID}
                className="fav-item"
                onClick={() => {
                  onSelectFavorite(fav);
                  onClose();
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  {fav.Poster && fav.Poster !== 'N/A' ? (
                    <img
                      src={fav.Poster}
                      alt={fav.Title}
                      style={{ width: 42, height: 58, objectFit: 'cover', borderRadius: 6 }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 42,
                        height: 58,
                        borderRadius: 6,
                        background: fav.accent || '#334155',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Film size={16} />
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {fav.Title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {fav.Year} • {fav.Type}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn"
                  style={{ padding: 7 }}
                  aria-label={`Remove ${fav.Title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFavorite(fav);
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}

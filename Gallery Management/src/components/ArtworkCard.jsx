import { useState } from 'react';
import { ArrowUpRight, RefreshCw, Trash2 } from 'lucide-react';
import ArtworkImage from './ArtworkImage';
import { formatINR } from '../utils/formatters';

export default function ArtworkCard({
  artwork,
  isAdmin,
  isMutating,
  onSelect,
  onToggleStatus,
  onDelete,
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const isAvailable = artwork.status === 'Available';

  return (
    <article
      onClick={() => onSelect(artwork)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(artwork);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${artwork.title} by ${artwork.artist_name}`}
      className="group bg-white border border-stone-200/90 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-stone-300 transition-all duration-300 flex flex-col cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-700/40"
    >
      {/* Museum Frame Image */}
      <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden">
        <ArtworkImage
          src={artwork.image_url}
          alt={`${artwork.title} by ${artwork.artist_name}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Status Pill */}
        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase backdrop-blur-md shadow-sm ${
            isAvailable
              ? 'bg-emerald-950/80 text-emerald-100 border border-emerald-400/30'
              : 'bg-stone-900/85 text-stone-200 border border-stone-500/30'
          }`}
        >
          {artwork.status}
        </span>

        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-stone-900 text-xs font-medium opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 shadow-sm">
          Inspect <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* Placard Info */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-800 mb-1">
            {artwork.category}
          </p>
          <h3 className="font-serif text-xl font-semibold text-stone-900 leading-snug group-hover:text-amber-900 transition-colors line-clamp-1">
            {artwork.title}
          </h3>
          <p className="text-sm text-stone-600 mt-0.5">{artwork.artist_name}</p>
        </div>

        <div className="mt-4 pt-3.5 border-t border-stone-100 flex items-center justify-between gap-2">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-stone-400">
              Catalog Price
            </span>
            <span className="text-base font-semibold text-stone-900">
              {formatINR(artwork.price_inr)}
            </span>
          </div>
          <span className="text-xs text-stone-400">{artwork.dimensions}</span>
        </div>

        {/* Curator Admin Inline Controls */}
        {isAdmin && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-4 pt-3 border-t border-dashed border-amber-200 flex items-center justify-between gap-2"
          >
            <button
              type="button"
              disabled={isMutating}
              onClick={() =>
                onToggleStatus(
                  artwork.id,
                  isAvailable ? 'Sold' : 'Available'
                )
              }
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 disabled:opacity-50 transition"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Mark {isAvailable ? 'Sold' : 'Available'}
            </button>

            {confirmingDelete ? (
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => onDelete(artwork.id)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="px-2 py-1.5 rounded-lg text-xs font-medium bg-stone-100 text-stone-700 hover:bg-stone-200 transition"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={isMutating}
                onClick={() => setConfirmingDelete(true)}
                aria-label={`Delete ${artwork.title}`}
                className="inline-flex items-center justify-center p-1.5 rounded-lg text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 disabled:opacity-50 transition"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

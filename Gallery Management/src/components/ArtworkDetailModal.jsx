import { useEffect, useState } from 'react';
import {
  Mail,
  Phone,
  RefreshCw,
  Ruler,
  Layers,
  Calendar,
  Trash2,
  X,
} from 'lucide-react';
import ArtworkImage from './ArtworkImage';
import { formatINR } from '../utils/formatters';

export default function ArtworkDetailModal({
  artwork,
  isAdmin,
  isMutating,
  onClose,
  onToggleStatus,
  onDelete,
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    setConfirmingDelete(false);
  }, [artwork?.id]);

  useEffect(() => {
    if (!artwork) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [artwork, onClose]);

  if (!artwork) return null;

  const isAvailable = artwork.status === 'Available';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="artwork-modal-title"
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-stone-200 max-h-[90vh] flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close artwork details"
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 text-stone-700 hover:text-stone-950 hover:bg-white shadow-md border border-stone-200 transition"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left: Artwork Image */}
        <div className="md:w-1/2 bg-stone-100 flex items-center justify-center min-h-[260px] md:min-h-[480px] relative">
          <ArtworkImage
            src={artwork.image_url}
            alt={artwork.title}
            className="w-full h-full object-cover max-h-[400px] md:max-h-full"
          />
        </div>

        {/* Right: Curatorial Placard */}
        <div className="md:w-1/2 p-6 sm:p-8 overflow-y-auto flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-semibold uppercase tracking-wider">
                {artwork.category}
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                  isAvailable
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-stone-100 text-stone-700 border border-stone-200'
                }`}
              >
                {artwork.status}
              </span>
            </div>

            <h2
              id="artwork-modal-title"
              className="font-serif text-3xl font-semibold text-stone-900 leading-tight"
            >
              {artwork.title}
            </h2>
            <p className="text-base text-stone-600 mt-1">
              By <span className="font-medium text-stone-900">{artwork.artist_name}</span>
            </p>

            <div className="mt-5 pb-5 border-b border-stone-200 flex items-baseline justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-stone-400 block">
                  Acquisition Price
                </span>
                <span className="text-2xl font-bold text-stone-900">
                  {formatINR(artwork.price_inr)}
                </span>
              </div>
              {isAvailable ? (
                <span className="text-xs font-medium text-emerald-700">
                  Ready for private acquisition
                </span>
              ) : (
                <span className="text-xs font-medium text-stone-500">
                  Held in private collection
                </span>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-stone-700">
              {artwork.description}
            </p>

            {/* Specifications */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-stone-50 border border-stone-200/80 rounded-xl p-3.5">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-stone-400">
                  <Layers className="h-3 w-3" /> Medium
                </span>
                <p className="text-xs font-medium text-stone-800 mt-0.5">
                  {artwork.medium || 'Mixed Media'}
                </p>
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-stone-400">
                  <Ruler className="h-3 w-3" /> Dimensions
                </span>
                <p className="text-xs font-medium text-stone-800 mt-0.5">
                  {artwork.dimensions || '24 x 36 in'}
                </p>
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-stone-400">
                  <Calendar className="h-3 w-3" /> Year
                </span>
                <p className="text-xs font-medium text-stone-800 mt-0.5">
                  {artwork.year_created || 2025}
                </p>
              </div>
            </div>

            {/* Artist Contact */}
            <div className="mt-5 bg-amber-50/60 border border-amber-200/70 rounded-xl p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-900 mb-2.5">
                Artist & Provenance Inquiry
              </h4>
              <div className="space-y-1.5 text-sm">
                <a
                  href={`mailto:${artwork.artist_email}?subject=${encodeURIComponent(
                    `Inquiry regarding "${artwork.title}"`
                  )}`}
                  className="flex items-center gap-2 text-stone-800 hover:text-amber-900 transition"
                >
                  <Mail className="h-4 w-4 text-amber-800 shrink-0" />
                  <span className="truncate">{artwork.artist_email}</span>
                </a>
                <a
                  href={`tel:${artwork.artist_phone}`}
                  className="flex items-center gap-2 text-stone-800 hover:text-amber-900 transition"
                >
                  <Phone className="h-4 w-4 text-amber-800 shrink-0" />
                  <span>{artwork.artist_phone}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Curator Controls inside Modal */}
          {isAdmin && (
            <div className="mt-6 pt-4 border-t border-stone-200 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isMutating}
                onClick={() =>
                  onToggleStatus(
                    artwork.id,
                    isAvailable ? 'Sold' : 'Available'
                  )
                }
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-stone-900 text-white hover:bg-stone-800 disabled:opacity-50 transition"
              >
                <RefreshCw className="h-4 w-4" />
                Toggle Status to {isAvailable ? 'Sold' : 'Available'}
              </button>

              {confirmingDelete ? (
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={async () => {
                      await onDelete(artwork.id);
                      onClose();
                    }}
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium bg-stone-100 text-stone-700 hover:bg-stone-200 transition"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 disabled:opacity-50 transition"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { CalendarPlus, ImagePlus, ShieldCheck } from 'lucide-react';

export default function CuratorToolbar({
  artworks,
  exhibitions,
  bookingsCount,
  onOpenAddArtwork,
  onOpenAddExhibition,
}) {
  const availableCount = artworks.filter((a) => a.status === 'Available').length;
  const soldCount = artworks.length - availableCount;

  return (
    <section
      aria-label="Curator Admin Controls"
      className="mb-8 bg-gradient-to-r from-amber-950 via-stone-900 to-stone-900 text-stone-100 rounded-2xl p-5 sm:p-6 shadow-md border border-amber-800/40"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-semibold mb-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            Curator Admin Mode Active — Live CRUD Enabled
          </div>
          <h2 className="font-serif text-2xl font-semibold text-white">
            Gallery Curation &amp; Inventory Studio
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 mt-1">
            Add new artworks, toggle collection availability, delete entries, or publish upcoming exhibitions directly to Supabase.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAddArtwork}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-stone-950 text-sm font-semibold hover:bg-amber-400 transition shadow-sm"
          >
            <ImagePlus className="h-4 w-4" />
            Add New Artwork
          </button>

          <button
            type="button"
            onClick={onOpenAddExhibition}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white border border-white/20 text-sm font-medium hover:bg-white/20 transition"
          >
            <CalendarPlus className="h-4 w-4" />
            Publish Exhibition
          </button>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white/5 rounded-xl px-3.5 py-2.5">
          <span className="text-stone-400 block">Total Catalog</span>
          <span className="text-lg font-semibold text-white">
            {artworks.length} Works
          </span>
        </div>
        <div className="bg-white/5 rounded-xl px-3.5 py-2.5">
          <span className="text-stone-400 block">Available / Sold</span>
          <span className="text-lg font-semibold text-emerald-300">
            {availableCount}{' '}
            <span className="text-stone-400 font-normal">/ {soldCount}</span>
          </span>
        </div>
        <div className="bg-white/5 rounded-xl px-3.5 py-2.5">
          <span className="text-stone-400 block">Exhibitions</span>
          <span className="text-lg font-semibold text-amber-200">
            {exhibitions.length} Scheduled
          </span>
        </div>
        <div className="bg-white/5 rounded-xl px-3.5 py-2.5">
          <span className="text-stone-400 block">Confirmed Bookings</span>
          <span className="text-lg font-semibold text-white">
            {bookingsCount} Passes
          </span>
        </div>
      </div>
    </section>
  );
}

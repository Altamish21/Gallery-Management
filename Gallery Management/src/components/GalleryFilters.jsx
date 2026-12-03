import { Search, SlidersHorizontal, X } from 'lucide-react';

export const PRICE_RANGES = [
  { id: 'all', label: 'All Price Tiers' },
  { id: 'under-50k', label: 'Under ₹50,000' },
  { id: '50k-150k', label: '₹50,000 – ₹1,50,000' },
  { id: '150k-300k', label: '₹1,50,000 – ₹3,00,000' },
  { id: 'above-300k', label: 'Above ₹3,00,000' },
];

export default function GalleryFilters({
  searchQuery,
  onSearchChange,
  categories,
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  availability,
  onAvailabilityChange,
  totalCount,
  filteredCount,
  onResetFilters,
}) {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    priceRange !== 'all' ||
    availability !== 'All';

  return (
    <section
      aria-label="Artwork Search and Filters"
      className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-6 shadow-sm mb-8"
    >
      {/* Top row: Search + Dropdowns */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
        <div className="md:col-span-6 relative">
          <Search className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by artwork title or artist name..."
            aria-label="Search by artwork title or artist name"
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 rounded-full"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="md:col-span-3">
          <select
            value={priceRange}
            onChange={(e) => onPriceRangeChange(e.target.value)}
            aria-label="Filter by price range"
            className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700 transition"
          >
            {PRICE_RANGES.map((tier) => (
              <option key={tier.id} value={tier.id}>
                {tier.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={availability}
            onChange={(e) => onAvailabilityChange(e.target.value)}
            aria-label="Filter by availability"
            className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700 transition"
          >
            <option value="All">All Availability</option>
            <option value="Available">Available Only</option>
            <option value="Sold">Sold Archive</option>
          </select>
        </div>
      </div>

      {/* Category Pills & Results Count */}
      <div className="mt-4 pt-4 border-t border-stone-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-stone-400 mr-1 shrink-0">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Medium
          </span>
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                  active
                    ? 'bg-stone-900 text-stone-50 shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200/80'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-3 text-xs text-stone-500 shrink-0">
          <span>
            Showing <strong className="text-stone-800">{filteredCount}</strong> of{' '}
            <strong className="text-stone-800">{totalCount}</strong> works
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-amber-800 hover:text-amber-950 font-medium underline underline-offset-2"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

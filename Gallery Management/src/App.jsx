import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Frame,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { isSupabaseConfigured } from './lib/supabaseClient';
import {
  FALLBACK_ARTWORKS,
  FALLBACK_BOOKINGS,
  FALLBACK_EXHIBITIONS,
} from './data/fallbackData';
import {
  bookExhibitionTickets,
  createArtwork,
  createExhibition,
  deleteArtwork,
  fetchArtworks,
  fetchBookings,
  fetchExhibitions,
  updateArtworkStatus,
} from './services/galleryService';
import { generateBookingReference } from './utils/formatters';
import SupabaseConfigBanner from './components/SupabaseConfigBanner';
import Navbar from './components/Navbar';
import CuratorToolbar from './components/CuratorToolbar';
import GalleryFilters from './components/GalleryFilters';
import ArtworkCard from './components/ArtworkCard';
import ArtworkDetailModal from './components/ArtworkDetailModal';
import ExhibitionsSection from './components/ExhibitionsSection';
import BookingModal from './components/BookingModal';
import MyBookingsView from './components/MyBookingsView';
import AddArtworkModal from './components/AddArtworkModal';
import AddExhibitionModal from './components/AddExhibitionModal';

const DEFAULT_CATEGORIES = [
  'All',
  'Oil Painting',
  'Abstract',
  'Sculpture',
  'Digital Art',
  'Watercolor',
];

function getTabFromPath(pathname) {
  const normalized = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (normalized === '/exhibitions') return 'exhibitions';
  if (normalized === '/my-bookings' || normalized === '/bookings') {
    return 'bookings';
  }
  return 'gallery';
}

function matchesPriceRange(priceValue, rangeId) {
  const price = Number(priceValue) || 0;
  switch (rangeId) {
    case 'under-50k':
      return price < 50000;
    case '50k-150k':
      return price >= 50000 && price <= 150000;
    case '150k-300k':
      return price > 150000 && price <= 300000;
    case 'above-300k':
      return price > 300000;
    default:
      return true;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState(() =>
    getTabFromPath(window.location.pathname)
  );
  const [isAdmin, setIsAdmin] = useState(false);

  // Core data state
  const [artworks, setArtworks] = useState(() =>
    isSupabaseConfigured ? [] : FALLBACK_ARTWORKS
  );
  const [exhibitions, setExhibitions] = useState(() =>
    isSupabaseConfigured ? [] : FALLBACK_EXHIBITIONS
  );
  const [bookings, setBookings] = useState(() =>
    isSupabaseConfigured ? [] : FALLBACK_BOOKINGS
  );

  // Loading & error state
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [isBookingsLoading, setIsBookingsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [dbError, setDbError] = useState('');
  const [toast, setToast] = useState(null);

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState('all');
  const [availability, setAvailability] = useState('All');

  // Modals
  const [selectedArtwork, setSelectedArtwork] = useState(null);
  const [bookingExhibition, setBookingExhibition] = useState(null);
  const [isAddArtworkOpen, setIsAddArtworkOpen] = useState(false);
  const [isAddExhibitionOpen, setIsAddExhibitionOpen] = useState(false);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Sync SPA browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      setActiveTab(getTabFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = useCallback((tab, path) => {
    setActiveTab(tab);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loadAllData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setDbError('');
    try {
      const [artData, exhData, bookingData] = await Promise.all([
        fetchArtworks(),
        fetchExhibitions(),
        fetchBookings(),
      ]);
      setArtworks(artData);
      setExhibitions(exhData);
      setBookings(bookingData);
    } catch (err) {
      setDbError(
        err?.message ||
          'Could not fetch data from Supabase. Verify your SQL schema and credentials.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleRefreshBookings = useCallback(async () => {
    if (!isSupabaseConfigured) {
      showToast('Bookings refreshed (local preview mode).');
      return;
    }
    setIsBookingsLoading(true);
    try {
      const bookingData = await fetchBookings();
      setBookings(bookingData);
    } catch (err) {
      showToast(err?.message || 'Failed to refresh bookings.', 'error');
    } finally {
      setIsBookingsLoading(false);
    }
  }, [showToast]);

  // Dynamically include default categories + any custom categories stored in DB
  const categories = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    artworks.forEach((art) => {
      if (art.category) set.add(art.category);
    });
    return Array.from(set);
  }, [artworks]);

  const filteredArtworks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return artworks.filter((art) => {
      const matchesSearch =
        !q ||
        art.title?.toLowerCase().includes(q) ||
        art.artist_name?.toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === 'All' || art.category === selectedCategory;
      const matchesPrice = matchesPriceRange(art.price_inr, priceRange);
      const matchesStatus =
        availability === 'All' || art.status === availability;

      return matchesSearch && matchesCategory && matchesPrice && matchesStatus;
    });
  }, [artworks, searchQuery, selectedCategory, priceRange, availability]);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All');
    setPriceRange('all');
    setAvailability('All');
  }, []);

  // CRUD Handlers
  const handleCreateArtwork = async (payload) => {
    if (!isSupabaseConfigured) {
      const localItem = {
        ...payload,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
      };
      setArtworks((prev) => [localItem, ...prev]);
      showToast(`"${localItem.title}" added to catalog (preview mode).`);
      return localItem;
    }

    setIsMutating(true);
    try {
      const created = await createArtwork(payload);
      setArtworks((prev) => [created, ...prev]);
      showToast(`"${created.title}" published to Supabase catalog.`);
      return created;
    } finally {
      setIsMutating(false);
    }
  };

  const handleToggleArtworkStatus = async (artworkId, nextStatus) => {
    if (!isSupabaseConfigured) {
      setArtworks((prev) =>
        prev.map((item) =>
          item.id === artworkId ? { ...item, status: nextStatus } : item
        )
      );
      setSelectedArtwork((prev) =>
        prev?.id === artworkId ? { ...prev, status: nextStatus } : prev
      );
      showToast(`Status updated to ${nextStatus} (preview mode).`);
      return;
    }

    setIsMutating(true);
    try {
      const updated = await updateArtworkStatus(artworkId, nextStatus);
      setArtworks((prev) =>
        prev.map((item) => (item.id === artworkId ? updated : item))
      );
      setSelectedArtwork((prev) =>
        prev?.id === artworkId ? updated : prev
      );
      showToast(`Artwork marked as ${nextStatus}.`);
    } catch (err) {
      showToast(err?.message || 'Failed to update status.', 'error');
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteArtwork = async (artworkId) => {
    if (!isSupabaseConfigured) {
      setArtworks((prev) => prev.filter((item) => item.id !== artworkId));
      showToast('Artwork removed from catalog (preview mode).');
      return;
    }

    setIsMutating(true);
    try {
      await deleteArtwork(artworkId);
      setArtworks((prev) => prev.filter((item) => item.id !== artworkId));
      showToast('Artwork deleted from Supabase.');
    } catch (err) {
      showToast(err?.message || 'Failed to delete artwork.', 'error');
    } finally {
      setIsMutating(false);
    }
  };

  const handleCreateExhibition = async (payload) => {
    if (!isSupabaseConfigured) {
      const localExh = {
        ...payload,
        id: crypto.randomUUID(),
        available_seats: Number(payload.total_seats),
        created_at: new Date().toISOString(),
      };
      setExhibitions((prev) => [...prev, localExh]);
      showToast(`Exhibition "${localExh.title}" published (preview mode).`);
      return localExh;
    }

    setIsMutating(true);
    try {
      const created = await createExhibition(payload);
      setExhibitions((prev) =>
        [...prev, created].sort((a, b) =>
          (a.start_date || '').localeCompare(b.start_date || '')
        )
      );
      showToast(`Exhibition "${created.title}" published to Supabase.`);
      return created;
    } finally {
      setIsMutating(false);
    }
  };

  const handleBookExhibition = async ({
    exhibition,
    visitorName,
    visitorEmail,
    visitorPhone,
    ticketsCount,
  }) => {
    if (!isSupabaseConfigured) {
      if (exhibition.available_seats < ticketsCount) {
        throw new Error(
          `Only ${exhibition.available_seats} seat(s) remaining.`
        );
      }
      const nextSeats = exhibition.available_seats - ticketsCount;
      const updatedExhibition = { ...exhibition, available_seats: nextSeats };
      const booking = {
        id: crypto.randomUUID(),
        exhibition_id: exhibition.id,
        booking_reference: generateBookingReference(),
        visitor_name: visitorName.trim(),
        visitor_email: visitorEmail.trim(),
        visitor_phone: visitorPhone.trim(),
        tickets_count: ticketsCount,
        status: 'Confirmed',
        created_at: new Date().toISOString(),
        exhibitions: {
          id: exhibition.id,
          title: exhibition.title,
          start_date: exhibition.start_date,
          end_date: exhibition.end_date,
          venue: exhibition.venue,
        },
      };

      setExhibitions((prev) =>
        prev.map((item) =>
          item.id === exhibition.id ? updatedExhibition : item
        )
      );
      setBookings((prev) => [booking, ...prev]);
      showToast(`Booking ${booking.booking_reference} confirmed!`);
      return { booking, updatedExhibition };
    }

    const result = await bookExhibitionTickets({
      exhibition,
      visitorName,
      visitorEmail,
      visitorPhone,
      ticketsCount,
    });

    setExhibitions((prev) =>
      prev.map((item) =>
        item.id === exhibition.id ? result.updatedExhibition : item
      )
    );
    setBookings((prev) => [result.booking, ...prev]);
    showToast(`Booking ${result.booking.booking_reference} confirmed!`);
    return result;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-900">
      {/* Top Banner if Supabase Env Vars are missing */}
      {!isSupabaseConfigured && <SupabaseConfigBanner />}

      {/* Sticky Navigation Header */}
      <Navbar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        isAdmin={isAdmin}
        onToggleAdmin={() => setIsAdmin((prev) => !prev)}
        bookingsCount={bookings.length}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Database Error Alert */}
        {dbError && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-red-900">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Supabase Connection Notice</p>
                <p className="text-xs text-red-700 mt-0.5">{dbError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadAllData}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-900 text-xs font-semibold transition shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Sync
            </button>
          </div>
        )}

        {/* Curator Admin Live CRUD Panel */}
        {isAdmin && (
          <CuratorToolbar
            artworks={artworks}
            exhibitions={exhibitions}
            bookingsCount={bookings.length}
            onOpenAddArtwork={() => setIsAddArtworkOpen(true)}
            onOpenAddExhibition={() => setIsAddExhibitionOpen(true)}
          />
        )}

        {/* Active View */}
        {activeTab === 'gallery' && (
          <>
            {/* Editorial Museum Header */}
            <section className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-800 mb-2">
                  Permanent &amp; Acquisition Catalog
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-stone-900 tracking-tight leading-none">
                  Curated Fine Art Collection
                </h1>
                <p className="text-sm sm:text-base text-stone-600 mt-3 max-w-2xl">
                  Explore original paintings, stone sculptures, and limited-edition archival works across our Mumbai &amp; New Delhi wings. Click any piece for provenance and artist inquiries.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleNavigate('exhibitions', '/exhibitions')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 text-stone-50 text-sm font-medium hover:bg-amber-900 transition shrink-0 self-start lg:self-auto shadow-sm"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                Explore Exhibitions ({exhibitions.length})
              </button>
            </section>

            {/* Multi-Criteria Search & Filters */}
            <GalleryFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              priceRange={priceRange}
              onPriceRangeChange={setPriceRange}
              availability={availability}
              onAvailabilityChange={setAvailability}
              totalCount={artworks.length}
              filteredCount={filteredArtworks.length}
              onResetFilters={resetFilters}
            />

            {/* Artwork Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div
                    key={n}
                    className="bg-white border border-stone-200 rounded-2xl overflow-hidden animate-pulse"
                  >
                    <div className="aspect-[4/3] bg-stone-200" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 w-20 bg-stone-200 rounded" />
                      <div className="h-5 w-3/4 bg-stone-200 rounded" />
                      <div className="h-4 w-1/2 bg-stone-100 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : artworks.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
                <Frame className="h-10 w-10 text-stone-300 mx-auto mb-3" />
                <h3 className="font-serif text-2xl text-stone-900">
                  The Gallery Catalog Is Currently Empty
                </h3>
                <p className="text-sm text-stone-500 mt-1.5 max-w-md mx-auto">
                  {isAdmin
                    ? 'Add your first artwork using the Curator Studio above to populate the live catalog.'
                    : 'Seed your Supabase database using supabase_setup.sql or switch to Curator Admin mode to add artworks.'}
                </p>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setIsAddArtworkOpen(true)}
                    className="mt-5 px-5 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-amber-900 transition"
                  >
                    Add First Artwork
                  </button>
                )}
              </div>
            ) : filteredArtworks.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
                <Frame className="h-10 w-10 text-stone-300 mx-auto mb-3" />
                <h3 className="font-serif text-2xl text-stone-900">
                  No Artworks Match Your Criteria
                </h3>
                <p className="text-sm text-stone-500 mt-1.5 max-w-md mx-auto">
                  Adjust your search query, category pill, price tier, or availability filter to discover more pieces in the catalog.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-amber-900 transition"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredArtworks.map((artwork) => (
                  <ArtworkCard
                    key={artwork.id}
                    artwork={artwork}
                    isAdmin={isAdmin}
                    isMutating={isMutating}
                    onSelect={setSelectedArtwork}
                    onToggleStatus={handleToggleArtworkStatus}
                    onDelete={handleDeleteArtwork}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'exhibitions' && (
          <ExhibitionsSection
            exhibitions={exhibitions}
            isLoading={isLoading}
            isAdmin={isAdmin}
            onBookExhibition={setBookingExhibition}
            onOpenNewExhibition={() => setIsAddExhibitionOpen(true)}
          />
        )}

        {activeTab === 'bookings' && (
          <MyBookingsView
            bookings={bookings}
            isLoading={isLoading || isBookingsLoading}
            onRefresh={handleRefreshBookings}
            onExploreExhibitions={() =>
              handleNavigate('exhibitions', '/exhibitions')
            }
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white/70 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <p>
            <span className="font-serif text-sm font-semibold text-stone-800">
              Atelier Aurelia
            </span>{' '}
            · Art Gallery Management System (AGMS)
          </p>
          <p>
            {isSupabaseConfigured
              ? 'Connected to live Supabase database'
              : 'Preview mode (Supabase env variables pending)'}
          </p>
        </div>
      </footer>

      {/* Modals */}
      <ArtworkDetailModal
        artwork={selectedArtwork}
        isAdmin={isAdmin}
        isMutating={isMutating}
        onClose={() => setSelectedArtwork(null)}
        onToggleStatus={handleToggleArtworkStatus}
        onDelete={handleDeleteArtwork}
      />

      <BookingModal
        exhibition={bookingExhibition}
        onClose={() => setBookingExhibition(null)}
        onSubmitBooking={handleBookExhibition}
        onGoToBookings={() => handleNavigate('bookings', '/my-bookings')}
      />

      <AddArtworkModal
        isOpen={isAddArtworkOpen}
        onClose={() => setIsAddArtworkOpen(false)}
        onCreateArtwork={handleCreateArtwork}
      />

      <AddExhibitionModal
        isOpen={isAddExhibitionOpen}
        onClose={() => setIsAddExhibitionOpen(false)}
        onCreateExhibition={handleCreateExhibition}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition ${
            toast.type === 'error'
              ? 'bg-red-950 text-red-50 border-red-800'
              : 'bg-stone-900 text-stone-50 border-stone-700'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 text-red-300 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

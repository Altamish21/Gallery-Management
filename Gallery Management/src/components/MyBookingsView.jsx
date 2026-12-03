import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Ticket,
  User,
} from 'lucide-react';
import { formatDateRange, formatTimestamp } from '../utils/formatters';

export default function MyBookingsView({
  bookings,
  isLoading,
  onRefresh,
  onExploreExhibitions,
}) {
  const [filterText, setFilterText] = useState('');

  const filteredBookings = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    if (!query) return bookings;
    return bookings.filter((b) => {
      const exhTitle = b.exhibitions?.title?.toLowerCase() || '';
      return (
        b.booking_reference?.toLowerCase().includes(query) ||
        b.visitor_name?.toLowerCase().includes(query) ||
        b.visitor_email?.toLowerCase().includes(query) ||
        exhTitle.includes(query)
      );
    });
  }, [bookings, filterText]);

  return (
    <section aria-label="My Bookings">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800 mb-1.5">
            Confirmed Passes
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900">
            My Exhibition Bookings
          </h2>
          <p className="text-sm text-stone-600 mt-1.5">
            Live booking ledger synced with Supabase. Present your booking reference at the gallery entrance.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-stone-200 bg-white text-stone-700 text-sm font-medium hover:bg-stone-50 disabled:opacity-50 transition shrink-0"
        >
          <RefreshCw
            className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
          />
          Refresh Ledger
        </button>
      </div>

      {bookings.length > 0 && (
        <div className="mb-6 relative max-w-md">
          <Search className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter by reference, visitor name, email, or exhibition..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
          />
        </div>
      )}

      {isLoading && bookings.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-48 rounded-2xl bg-white border border-stone-200 p-6 animate-pulse"
            >
              <div className="h-4 w-32 bg-stone-200 rounded mb-4" />
              <div className="h-6 w-3/4 bg-stone-200 rounded mb-3" />
              <div className="h-4 w-1/2 bg-stone-100 rounded" />
            </div>
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
          <Ticket className="h-10 w-10 text-stone-300 mx-auto mb-3" />
          <h3 className="font-serif text-2xl text-stone-900">
            {bookings.length === 0
              ? 'No Bookings Confirmed Yet'
              : 'No Matching Bookings'}
          </h3>
          <p className="text-sm text-stone-500 mt-1.5 max-w-md mx-auto">
            {bookings.length === 0
              ? 'Reserve passes for an ongoing or upcoming exhibition to see your digital confirmation receipts here.'
              : 'Try clearing your filter query to view all confirmed exhibition passes.'}
          </p>
          {bookings.length === 0 && (
            <button
              type="button"
              onClick={onExploreExhibitions}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-amber-900 transition"
            >
              Browse Exhibitions
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredBookings.map((booking) => (
            <article
              key={booking.id}
              className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-dashed border-stone-200">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-stone-400 block">
                      Booking Reference
                    </span>
                    <span className="font-mono text-sm font-bold text-stone-900">
                      {booking.booking_reference}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-semibold">
                      {booking.tickets_count}{' '}
                      {booking.tickets_count === 1 ? 'Ticket' : 'Tickets'}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                      {booking.status || 'Confirmed'}
                    </span>
                  </div>
                </div>

                <h3 className="font-serif text-xl font-semibold text-stone-900 mt-4">
                  {booking.exhibitions?.title || 'Gallery Exhibition Pass'}
                </h3>

                {booking.exhibitions && (
                  <div className="mt-2 space-y-1 text-xs text-stone-600">
                    <p className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-amber-800" />
                      {formatDateRange(
                        booking.exhibitions.start_date,
                        booking.exhibitions.end_date
                      )}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-amber-800" />
                      {booking.exhibitions.venue}
                    </p>
                  </div>
                )}

                <div className="mt-4 pt-3.5 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-stone-700">
                  <div className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                    <span className="font-medium truncate">
                      {booking.visitor_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                    <span>{booking.visitor_phone}</span>
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                    <span className="truncate">{booking.visitor_email}</span>
                  </div>
                </div>
              </div>

              {booking.created_at && (
                <p className="mt-4 pt-3 border-t border-stone-100 text-[11px] text-stone-400">
                  Booked {formatTimestamp(booking.created_at)}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

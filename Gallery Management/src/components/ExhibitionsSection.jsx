import { CalendarDays, MapPin, Ticket, Users, Sparkles } from 'lucide-react';
import ArtworkImage from './ArtworkImage';
import {
  formatDateRange,
  getExhibitionTimelineStatus,
} from '../utils/formatters';

export default function ExhibitionsSection({
  exhibitions,
  isLoading = false,
  isAdmin,
  onBookExhibition,
  onOpenNewExhibition,
}) {
  return (
    <section aria-label="Gallery Exhibitions">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800 mb-1.5">
            Curated Program
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900">
            Ongoing &amp; Upcoming Exhibitions
          </h2>
          <p className="text-sm text-stone-600 mt-1.5 max-w-2xl">
            Reserve timed entry passes for current gallery retrospectives and upcoming seasonal showcases. Seat counts update live with every confirmed booking.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={onOpenNewExhibition}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-800 text-white text-sm font-medium hover:bg-amber-900 shadow-sm transition shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            Publish Exhibition
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="bg-white border border-stone-200 rounded-2xl overflow-hidden animate-pulse"
            >
              <div className="h-52 bg-stone-200" />
              <div className="p-6 space-y-3">
                <div className="h-6 w-3/4 bg-stone-200 rounded" />
                <div className="h-4 w-1/2 bg-stone-100 rounded" />
                <div className="h-16 w-full bg-stone-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : exhibitions.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
          <CalendarDays className="h-10 w-10 text-stone-300 mx-auto mb-3" />
          <h3 className="font-serif text-2xl text-stone-800">
            No Exhibitions Scheduled
          </h3>
          <p className="text-sm text-stone-500 mt-1">
            Switch to Curator Admin mode to publish an exhibition to the calendar.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {exhibitions.map((exhibition) => {
            const timelineStatus = getExhibitionTimelineStatus(
              exhibition.start_date,
              exhibition.end_date
            );
            const seatsLeft = Number(exhibition.available_seats ?? 0);
            const totalSeats = Number(exhibition.total_seats || seatsLeft || 1);
            const occupancyPct = Math.min(
              100,
              Math.max(0, Math.round(((totalSeats - seatsLeft) / totalSeats) * 100))
            );
            const isSoldOut = seatsLeft <= 0;
            const isConcluded = timelineStatus === 'Concluded';

            return (
              <article
                key={exhibition.id}
                className="bg-white border border-stone-200/90 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                <div className="relative h-52 bg-stone-100 overflow-hidden">
                  <ArtworkImage
                    src={exhibition.cover_image_url}
                    alt={exhibition.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-stone-950/15 to-transparent" />

                  <span
                    className={`absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md ${
                      timelineStatus === 'Ongoing'
                        ? 'bg-emerald-950/85 text-emerald-100 border border-emerald-400/30'
                        : timelineStatus === 'Upcoming'
                        ? 'bg-amber-950/85 text-amber-100 border border-amber-400/30'
                        : 'bg-stone-900/80 text-stone-200'
                    }`}
                  >
                    {timelineStatus}
                  </span>

                  <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                    <p className="text-[11px] uppercase tracking-wider text-stone-200/90">
                      Curated by {exhibition.curator_name || 'Gallery Curatorial Team'}
                    </p>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-stone-900 leading-snug">
                      {exhibition.title}
                    </h3>

                    <div className="mt-3 space-y-1.5 text-xs text-stone-600">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-amber-800 shrink-0" />
                        <span className="font-medium text-stone-800">
                          {formatDateRange(
                            exhibition.start_date,
                            exhibition.end_date
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-amber-800 shrink-0" />
                        <span>{exhibition.venue}</span>
                      </div>
                    </div>

                    <p className="mt-4 text-sm text-stone-600 leading-relaxed line-clamp-3">
                      {exhibition.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-stone-100">
                    {/* Seat availability indicator */}
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="inline-flex items-center gap-1.5 font-medium text-stone-700">
                        <Users className="h-3.5 w-3.5 text-stone-400" />
                        Remaining Seats
                      </span>
                      <span
                        className={`font-semibold ${
                          isSoldOut
                            ? 'text-red-700'
                            : seatsLeft <= 15
                            ? 'text-amber-800'
                            : 'text-emerald-800'
                        }`}
                      >
                        {seatsLeft} / {totalSeats} available
                      </span>
                    </div>

                    <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden mb-4">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isSoldOut
                            ? 'bg-red-500'
                            : seatsLeft <= 15
                            ? 'bg-amber-600'
                            : 'bg-emerald-700'
                        }`}
                        style={{ width: `${Math.max(6, 100 - occupancyPct)}%` }}
                      />
                    </div>

                    <button
                      type="button"
                      disabled={isSoldOut || isConcluded}
                      onClick={() => onBookExhibition(exhibition)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-stone-900 text-stone-50 hover:bg-amber-900 disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed transition"
                    >
                      <Ticket className="h-4 w-4" />
                      {isConcluded
                        ? 'Exhibition Concluded'
                        : isSoldOut
                        ? 'Sold Out'
                        : 'Book Exhibition'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

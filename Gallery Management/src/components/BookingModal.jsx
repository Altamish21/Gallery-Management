import { useEffect, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  MapPin,
  Printer,
  Ticket,
  X,
} from 'lucide-react';
import { formatDateRange, formatTimestamp } from '../utils/formatters';

export default function BookingModal({
  exhibition,
  onClose,
  onSubmitBooking,
  onGoToBookings,
}) {
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [ticketsCount, setTicketsCount] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    setVisitorName('');
    setVisitorEmail('');
    setVisitorPhone('');
    setTicketsCount(1);
    setError('');
    setReceipt(null);
  }, [exhibition?.id]);

  useEffect(() => {
    if (!exhibition) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [exhibition, onClose]);

  if (!exhibition) return null;

  const maxSeats = Math.max(1, Number(exhibition.available_seats || 1));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!visitorName.trim() || !visitorEmail.trim() || !visitorPhone.trim()) {
      setError('Please complete your name, email address, and phone number.');
      return;
    }

    const parsedTickets = Number(ticketsCount);
    if (
      !Number.isInteger(parsedTickets) ||
      parsedTickets < 1 ||
      parsedTickets > exhibition.available_seats
    ) {
      setError(
        `Please select between 1 and ${exhibition.available_seats} ticket(s).`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onSubmitBooking({
        exhibition,
        visitorName,
        visitorEmail,
        visitorPhone,
        ticketsCount: parsedTickets,
      });
      setReceipt(result.booking);
    } catch (err) {
      setError(
        err?.message || 'Unable to confirm booking. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close booking dialog"
          className="absolute top-4 right-4 p-2 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition"
        >
          <X className="h-5 w-5" />
        </button>

        {receipt ? (
          /* Confirmation Receipt State */
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="h-11 w-11 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Reservation Confirmed
                </p>
                <h2
                  id="booking-modal-title"
                  className="font-serif text-2xl font-semibold text-stone-900"
                >
                  Exhibition Pass Receipt
                </h2>
              </div>
            </div>

            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-dashed border-stone-300">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-stone-400 block">
                    Booking Reference
                  </span>
                  <span className="font-mono text-base font-bold text-stone-900">
                    {receipt.booking_reference}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                  {receipt.status || 'Confirmed'}
                </span>
              </div>

              <div>
                <span className="text-[11px] uppercase tracking-wider text-stone-400 block">
                  Exhibition
                </span>
                <p className="font-serif text-lg font-semibold text-stone-900">
                  {receipt.exhibitions?.title || exhibition.title}
                </p>
                <p className="text-xs text-stone-600 mt-1 flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-amber-800" />
                  {formatDateRange(
                    receipt.exhibitions?.start_date || exhibition.start_date,
                    receipt.exhibitions?.end_date || exhibition.end_date
                  )}
                </p>
                <p className="text-xs text-stone-600 mt-1 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-amber-800" />
                  {receipt.exhibitions?.venue || exhibition.venue}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-stone-200 text-xs">
                <div>
                  <span className="text-stone-400 block">Visitor Name</span>
                  <span className="font-medium text-stone-900">
                    {receipt.visitor_name}
                  </span>
                </div>
                <div>
                  <span className="text-stone-400 block">Tickets Reserved</span>
                  <span className="font-semibold text-stone-900">
                    {receipt.tickets_count}{' '}
                    {receipt.tickets_count === 1 ? 'Pass' : 'Passes'}
                  </span>
                </div>
                <div>
                  <span className="text-stone-400 block">Email</span>
                  <span className="font-medium text-stone-800 break-all">
                    {receipt.visitor_email}
                  </span>
                </div>
                <div>
                  <span className="text-stone-400 block">Phone</span>
                  <span className="font-medium text-stone-800">
                    {receipt.visitor_phone}
                  </span>
                </div>
              </div>

              {receipt.created_at && (
                <p className="text-[11px] text-stone-400 pt-2 border-t border-stone-200">
                  Issued on {formatTimestamp(receipt.created_at)} · Present this reference at the gallery reception desk.
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-300 text-stone-800 text-sm font-medium hover:bg-stone-50 transition"
              >
                <Printer className="h-4 w-4" />
                Print Receipt
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToBookings();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-amber-900 transition"
              >
                <Ticket className="h-4 w-4" />
                View in My Bookings
              </button>
            </div>
          </div>
        ) : (
          /* Booking Form State */
          <form onSubmit={handleSubmit} className="p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-800">
              Timed Entry Reservation
            </p>
            <h2
              id="booking-modal-title"
              className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900 mt-1 pr-8"
            >
              {exhibition.title}
            </h2>

            <div className="mt-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-600 space-y-1">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-amber-800" />
                <span>
                  {formatDateRange(exhibition.start_date, exhibition.end_date)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-amber-800" />
                <span>{exhibition.venue}</span>
              </div>
              <p className="text-emerald-800 font-medium pt-1">
                {exhibition.available_seats} seats currently available
              </p>
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                {error}
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="booking-visitor-name"
                  className="block text-xs font-medium text-stone-700 mb-1"
                >
                  Visitor Full Name *
                </label>
                <input
                  id="booking-visitor-name"
                  type="text"
                  required
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="e.g., Priya Sharma"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="booking-visitor-email"
                    className="block text-xs font-medium text-stone-700 mb-1"
                  >
                    Email Address *
                  </label>
                  <input
                    id="booking-visitor-email"
                    type="email"
                    required
                    value={visitorEmail}
                    onChange={(e) => setVisitorEmail(e.target.value)}
                    placeholder="priya@example.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-visitor-phone"
                    className="block text-xs font-medium text-stone-700 mb-1"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="booking-visitor-phone"
                    type="tel"
                    required
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                    placeholder="+91 98200 12345"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-tickets-count"
                  className="block text-xs font-medium text-stone-700 mb-1"
                >
                  Number of Tickets (Max {maxSeats}) *
                </label>
                <input
                  id="booking-tickets-count"
                  type="number"
                  min={1}
                  max={maxSeats}
                  required
                  value={ticketsCount}
                  onChange={(e) => setTicketsCount(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-stone-900 text-white hover:bg-amber-900 disabled:opacity-60 transition"
              >
                <Ticket className="h-4 w-4" />
                {isSubmitting ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

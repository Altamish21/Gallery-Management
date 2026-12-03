import { useEffect, useState } from 'react';
import { CalendarPlus, X } from 'lucide-react';

const INITIAL_FORM = {
  title: '',
  start_date: '',
  end_date: '',
  venue: '',
  total_seats: 80,
  curator_name: 'Atelier Aurelia Curatorial Team',
  cover_image_url:
    'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1200&q=80',
  description: '',
};

export default function AddExhibitionModal({
  isOpen,
  onClose,
  onCreateExhibition,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.end_date < form.start_date) {
      setError('End date cannot be earlier than the start date.');
      return;
    }

    const seats = Number(form.total_seats);
    if (!Number.isInteger(seats) || seats < 1) {
      setError('Total seats must be a positive whole number.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreateExhibition({
        ...form,
        total_seats: seats,
      });
      setForm(INITIAL_FORM);
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to publish exhibition.');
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
      aria-labelledby="add-exhibition-title"
    >
      <div
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-stone-200 max-h-[92vh] overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close publish exhibition dialog"
          className="absolute top-4 right-4 p-2 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800">
          Curator Studio
        </p>
        <h2
          id="add-exhibition-title"
          className="font-serif text-3xl font-semibold text-stone-900 mt-1"
        >
          Publish New Exhibition
        </h2>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="exh-title"
              className="block text-xs font-medium text-stone-700 mb-1"
            >
              Exhibition Title *
            </label>
            <input
              id="exh-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g., Echoes of Clay & Indigo"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="exh-start-date"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Start Date *
              </label>
              <input
                id="exh-start-date"
                type="date"
                required
                value={form.start_date}
                onChange={(e) => updateField('start_date', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>

            <div>
              <label
                htmlFor="exh-end-date"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                End Date *
              </label>
              <input
                id="exh-end-date"
                type="date"
                required
                value={form.end_date}
                onChange={(e) => updateField('end_date', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="exh-venue"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Gallery Hall / Venue *
              </label>
              <input
                id="exh-venue"
                type="text"
                required
                value={form.venue}
                onChange={(e) => updateField('venue', e.target.value)}
                placeholder="e.g., East Pavilion — Level 2"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>

            <div>
              <label
                htmlFor="exh-seats"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Seat Capacity *
              </label>
              <input
                id="exh-seats"
                type="number"
                min={1}
                required
                value={form.total_seats}
                onChange={(e) => updateField('total_seats', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="exh-curator"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Lead Curator
              </label>
              <input
                id="exh-curator"
                type="text"
                value={form.curator_name}
                onChange={(e) => updateField('curator_name', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>

            <div>
              <label
                htmlFor="exh-cover"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Cover Image URL
              </label>
              <input
                id="exh-cover"
                type="url"
                value={form.cover_image_url}
                onChange={(e) => updateField('cover_image_url', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="exh-description"
              className="block text-xs font-medium text-stone-700 mb-1"
            >
              Exhibition Synopsis *
            </label>
            <textarea
              id="exh-description"
              rows={3}
              required
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Summarize the curatorial theme, featured artists, and visitor highlights..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-stone-900 text-white hover:bg-amber-900 disabled:opacity-60 transition"
            >
              <CalendarPlus className="h-4 w-4" />
              {isSubmitting ? 'Publishing...' : 'Publish Exhibition'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

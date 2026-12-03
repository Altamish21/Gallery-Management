import { useEffect, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import ArtworkImage from './ArtworkImage';

const CATEGORY_OPTIONS = [
  'Oil Painting',
  'Abstract',
  'Sculpture',
  'Digital Art',
  'Watercolor',
  'Mixed Media',
];

const INITIAL_FORM = {
  title: '',
  artist_name: '',
  artist_email: '',
  artist_phone: '',
  category: 'Oil Painting',
  medium: '',
  dimensions: '',
  year_created: new Date().getFullYear(),
  price_inr: '',
  status: 'Available',
  image_url: '',
  description: '',
};

const SAMPLE_IMAGE_URLS = [
  {
    label: 'Abstract Canvas',
    url: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Oil Painting',
    url: 'https://images.unsplash.com/photo-1577083300575-b42d4598b25b?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Sculpture',
    url: 'https://images.unsplash.com/photo-1561214115-f2f134cc4912?auto=format&fit=crop&w=1000&q=80',
  },
];

export default function AddArtworkModal({ isOpen, onClose, onCreateArtwork }) {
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

    const price = Number(form.price_inr);
    if (Number.isNaN(price) || price < 0) {
      setError('Please enter a valid non-negative price in INR.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreateArtwork({
        ...form,
        price_inr: price,
      });
      setForm(INITIAL_FORM);
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to save artwork.');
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
      aria-labelledby="add-artwork-title"
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-stone-200 max-h-[92vh] overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close add artwork dialog"
          className="absolute top-4 right-4 p-2 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800">
          Curator Studio
        </p>
        <h2
          id="add-artwork-title"
          className="font-serif text-3xl font-semibold text-stone-900 mt-1"
        >
          Catalog New Artwork
        </h2>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Image URL + Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
            <div className="sm:col-span-8">
              <label
                htmlFor="artwork-image-url"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Artwork Image URL *
              </label>
              <input
                id="artwork-image-url"
                type="url"
                required
                value={form.image_url}
                onChange={(e) => updateField('image_url', e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-stone-400">Quick demo:</span>
                {SAMPLE_IMAGE_URLS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => updateField('image_url', sample.url)}
                    className="px-2 py-0.5 rounded-md bg-stone-100 hover:bg-stone-200 text-[11px] text-stone-700 transition"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-4 aspect-[4/3] rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
              {form.image_url ? (
                <ArtworkImage
                  src={form.image_url}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-stone-400">
                  Image Preview
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="artwork-title"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Artwork Title *
              </label>
              <input
                id="artwork-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g., Dusk at Varanasi Ghats"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>

            <div>
              <label
                htmlFor="artwork-artist"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Artist Name *
              </label>
              <input
                id="artwork-artist"
                type="text"
                required
                value={form.artist_name}
                onChange={(e) => updateField('artist_name', e.target.value)}
                placeholder="e.g., Anirudh Verma"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="artwork-email"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Artist Contact Email *
              </label>
              <input
                id="artwork-email"
                type="email"
                required
                value={form.artist_email}
                onChange={(e) => updateField('artist_email', e.target.value)}
                placeholder="artist@studio.in"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>

            <div>
              <label
                htmlFor="artwork-phone"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Artist Contact Phone *
              </label>
              <input
                id="artwork-phone"
                type="tel"
                required
                value={form.artist_phone}
                onChange={(e) => updateField('artist_phone', e.target.value)}
                placeholder="+91 98200 12345"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="artwork-category"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Category *
              </label>
              <select
                id="artwork-category"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="artwork-price"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Price (INR ₹) *
              </label>
              <input
                id="artwork-price"
                type="number"
                min={0}
                required
                value={form.price_inr}
                onChange={(e) => updateField('price_inr', e.target.value)}
                placeholder="95000"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>

            <div>
              <label
                htmlFor="artwork-status"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Initial Status
              </label>
              <select
                id="artwork-status"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              >
                <option value="Available">Available</option>
                <option value="Sold">Sold</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="artwork-medium"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Medium
              </label>
              <input
                id="artwork-medium"
                type="text"
                value={form.medium}
                onChange={(e) => updateField('medium', e.target.value)}
                placeholder="Oil on Linen"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>

            <div>
              <label
                htmlFor="artwork-dimensions"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Dimensions
              </label>
              <input
                id="artwork-dimensions"
                type="text"
                value={form.dimensions}
                onChange={(e) => updateField('dimensions', e.target.value)}
                placeholder="36 x 48 in"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>

            <div>
              <label
                htmlFor="artwork-year"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Year Created
              </label>
              <input
                id="artwork-year"
                type="number"
                min={1800}
                max={2030}
                value={form.year_created}
                onChange={(e) => updateField('year_created', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/20 focus:border-amber-700"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="artwork-description"
              className="block text-xs font-medium text-stone-700 mb-1"
            >
              Curatorial Description *
            </label>
            <textarea
              id="artwork-description"
              rows={3}
              required
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Describe the artwork's inspiration, technique, and provenance..."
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
              <ImagePlus className="h-4 w-4" />
              {isSubmitting ? 'Publishing...' : 'Publish Artwork'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

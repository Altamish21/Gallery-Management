import { AlertTriangle, X } from 'lucide-react';
import { useState } from 'react';

export default function SupabaseConfigBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      role="status"
      className="bg-amber-950 text-amber-50 border-b border-amber-800/80 px-4 py-2.5 text-xs sm:text-sm"
    >
      <div className="max-w-7xl mx-auto flex items-start sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2.5">
          <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0 mt-0.5 sm:mt-0" />
          <p className="leading-snug">
            <strong className="font-semibold text-amber-200">
              Supabase keys missing:
            </strong>{' '}
            Add{' '}
            <code className="px-1.5 py-0.5 rounded bg-amber-900/90 text-amber-100 font-mono text-xs">
              VITE_SUPABASE_URL
            </code>{' '}
            and{' '}
            <code className="px-1.5 py-0.5 rounded bg-amber-900/90 text-amber-100 font-mono text-xs">
              VITE_SUPABASE_ANON_KEY
            </code>{' '}
            to your <code className="font-mono text-xs">.env</code> file (and run{' '}
            <code className="font-mono text-xs">supabase_setup.sql</code>) to
            enable live database persistence. Showing interactive local preview
            data meanwhile.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss configuration reminder"
          className="p-1 rounded-lg text-amber-300 hover:text-white hover:bg-amber-900/70 transition shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

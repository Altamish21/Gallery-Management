import { CalendarDays, Eye, Frame, Palette, ShieldCheck, Ticket } from 'lucide-react';

export default function Navbar({
  activeTab,
  onNavigate,
  isAdmin,
  onToggleAdmin,
  bookingsCount,
}) {
  const navItems = [
    { id: 'gallery', label: 'Gallery Catalog', path: '/', icon: Frame },
    {
      id: 'exhibitions',
      label: 'Exhibitions',
      path: '/exhibitions',
      icon: CalendarDays,
    },
    {
      id: 'bookings',
      label: 'My Bookings',
      path: '/my-bookings',
      icon: Ticket,
      badge: bookingsCount,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('gallery', '/')}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <div className="h-10 w-10 rounded-xl bg-stone-900 text-amber-200 flex items-center justify-center shadow-sm group-hover:bg-amber-900 transition">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 block leading-none">
                Atelier Aurelia
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                Art Gallery Management
              </span>
            </div>
          </button>

          {/* Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="order-3 lg:order-2 w-full lg:w-auto flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id, item.path)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                    isActive
                      ? 'bg-stone-900 text-stone-50 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 text-[11px] font-semibold rounded-full ${
                        isActive
                          ? 'bg-amber-400 text-stone-950'
                          : 'bg-stone-200 text-stone-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Visitor View / Curator Admin Toggle Switch */}
          <div className="order-2 lg:order-3 flex items-center">
            <button
              type="button"
              role="switch"
              aria-checked={isAdmin}
              onClick={onToggleAdmin}
              className={`inline-flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-full border text-xs font-semibold transition shadow-sm ${
                isAdmin
                  ? 'bg-amber-900 text-amber-50 border-amber-700 hover:bg-amber-950'
                  : 'bg-white text-stone-700 border-stone-300 hover:border-stone-400'
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="h-4 w-4 text-amber-300" />
              ) : (
                <Eye className="h-4 w-4 text-stone-500" />
              )}
              <span className="hidden sm:inline">
                {isAdmin ? 'Curator Admin' : 'Visitor View'}
              </span>
              <span className="sm:hidden">{isAdmin ? 'Admin' : 'Visitor'}</span>

              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                  isAdmin ? 'bg-amber-500' : 'bg-stone-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                    isAdmin ? 'translate-x-4 ml-0.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

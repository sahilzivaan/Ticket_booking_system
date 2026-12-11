import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Globe,
  LogOut,
  Menu,
  Pencil,
  Save,
  SearchX,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import AdminEventFormFields, {
  PRESET_COVERS,
  validateEventForm,
} from '../components/AdminEventFormFields';
import { normalizeEventCode } from '../utils/bookingRules';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

function buildFormStateFromEvent(ev) {
  return {
    name: ev.name || '',
    code: ev.code || '',
    category: ev.category || 'Music',
    venue: ev.venue || '',
    date: ev.date || '',
    time: ev.time || '',
    price: String(ev.price ?? ''),
    totalSeats: String(ev.totalSeats ?? ''),
    description: ev.description || '',
    image: ev.image || PRESET_COVERS[0].url,
    status: ev.status || 'Upcoming',
  };
}

function EditEventForm({ event, events, onSave, onCancel }) {
  const [formData, setFormData] = useState(() => buildFormStateFromEvent(event));
  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateEventForm(formData, events, event.id);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSaving(true);
    try {
      const result = await onSave(event.id, {
        ...formData,
        code: normalizeEventCode(formData.code),
        price: Number(formData.price),
        totalSeats: Number(formData.totalSeats),
      });

      if (result?.ok) {
        onCancel();
      } else if (result?.errors && Object.keys(result.errors).length > 0) {
        setFormErrors(result.errors);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700">
              <Pencil className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold tracking-tight text-slate-900">
                Event Details
              </h2>
              <p className="text-xs text-slate-500">
                Update schedule, pricing, capacity, and presentation details.
              </p>
            </div>
          </div>

          <AdminEventFormFields
            formData={formData}
            setFormData={setFormData}
            formErrors={formErrors}
            isEdit
          />
        </div>

        <div className="min-w-0 space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-sm space-y-4">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Cover Preview
            </p>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 aspect-[16/10]">
              {formData.image ? (
                <img
                  src={formData.image}
                  alt={formData.name || 'Event cover'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-slate-400">
                  No cover image URL
                </div>
              )}
            </div>
            <div className="space-y-1 border-t border-slate-100 pt-3">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {formData.name || 'Untitled Event'}
              </p>
              <p className="text-xs font-mono text-slate-500 break-all">
                {normalizeEventCode(formData.code) || 'NO-CODE'}
              </p>
              <div className="flex items-center justify-between gap-2 pt-2 text-xs text-slate-600">
                <span>Available Seats</span>
                <span className="font-semibold text-slate-900">
                  {event.availableSeats} / {formData.totalSeats || event.totalSeats}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-sm space-y-3">
            <button
              type="submit"
              disabled={isSaving}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg gradient-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {isSaving ? 'Saving Changes...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

export default function AdminEditEventPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user, events, eventsLoading, updateEvent, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useBodyScrollLock(mobileMenuOpen);

  const targetEvent = useMemo(() => {
    return events.find((ev) => String(ev.id) === String(eventId)) || null;
  }, [events, eventId]);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    navigate('/login');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5 text-white">
      <div>
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="gradient-coral flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ring-1 ring-white/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight text-white">PulseStage</p>
            <p className="text-[11px] font-medium uppercase tracking-wider text-teal-200">
              Admin Console
            </p>
          </div>
        </div>

        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/50">
          Workspace
        </p>
        <nav className="space-y-1.5">
          <Link
            to="/admin/events"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 rounded-xl bg-white/15 px-3 py-2.5 text-sm font-medium text-white border border-white/20 shadow-sm"
          >
            <CalendarDays className="h-4 w-4 shrink-0 text-teal-200" />
            <span>Events Management</span>
          </Link>
          <Link
            to="/my-bookings"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Ticket className="h-4 w-4 shrink-0" />
            <span>User Bookings</span>
          </Link>
          <Link
            to="/events"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Globe className="h-4 w-4 shrink-0" />
            <span>Browse Live Site</span>
          </Link>
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/15 pt-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5 border border-white/15">
          <div className="gradient-coral flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white">
            {user?.initials || 'A'}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              {user?.name || 'Admin'}
            </p>
            <p className="truncate text-[11px] text-white/70">
              {user?.email || 'admin@pulsestage.io'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white hover:bg-white/15 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 gradient-luxury-hero border-r border-white/15">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm" />
          <aside
            className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto gradient-luxury-hero border-r border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Mobile Top Bar */}
        <header className="flex items-center justify-between border-b border-stone-200/80 bg-white/90 backdrop-blur-md px-4 py-3.5 shadow-sm lg:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="gradient-vibrant flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="truncate text-sm font-bold tracking-tight text-slate-900">
              PulseStage Admin
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-white/85 backdrop-blur-md px-4 sm:px-8 py-3.5 sm:py-4">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3 min-w-0 w-full">
              <Link
                to="/admin/events"
                className="inline-flex self-start shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Events
              </Link>
              <div className="min-w-0">
                <h1 className="text-lg font-semibold tracking-tight text-slate-900">
                  Edit Event
                </h1>
                {targetEvent && (
                  <p className="text-xs text-slate-500 break-words">
                    Updating {targetEvent.name} ({targetEvent.code})
                  </p>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-3.5 sm:px-8 py-5 sm:py-8">
          {eventsLoading && !targetEvent ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-8 shadow-sm animate-pulse space-y-4">
              <div className="h-5 w-48 rounded bg-slate-200" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-10 rounded-lg bg-slate-100" />
                <div className="h-10 rounded-lg bg-slate-100" />
              </div>
              <div className="h-28 rounded-lg bg-slate-100" />
            </div>
          ) : !targetEvent ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 border border-slate-200">
                <SearchX className="h-6 w-6 text-slate-400" />
              </div>
              <div className="space-y-1 max-w-md">
                <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                  Event not found
                </h2>
                <p className="text-sm text-slate-500">
                  The requested event could not be found or may have been deleted.
                </p>
              </div>
              <Link
                to="/admin/events"
                className="inline-flex items-center gap-2 rounded-lg gradient-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:opacity-95 transition-all"
              >
                <ArrowLeft className="h-4 w-4" />
                Return to Events Management
              </Link>
            </div>
          ) : (
            <EditEventForm
              key={targetEvent.id}
              event={targetEvent}
              events={events}
              onSave={updateEvent}
              onCancel={() => navigate('/admin/events')}
            />
          )}
        </main>
      </div>
    </div>
  );
}

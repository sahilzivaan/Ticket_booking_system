import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Globe,
  LogOut,
  Pencil,
  Save,
  SearchX,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import AdminEventFormFields, {
  PRESET_COVERS,
  validateEventForm,
} from '../components/AdminEventFormFields';
import { normalizeEventCode } from '../utils/bookingRules';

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
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700">
              <Pencil className="h-4 w-4" />
            </div>
            <div>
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

        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4">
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
              <p className="text-xs font-mono text-slate-500">
                {normalizeEventCode(formData.code) || 'NO-CODE'}
              </p>
              <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
                <span>Available Seats</span>
                <span className="font-semibold text-slate-900">
                  {event.availableSeats} / {formData.totalSeats || event.totalSeats}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-3">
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

  const targetEvent = useMemo(() => {
    return events.find((ev) => String(ev.id) === String(eventId)) || null;
  }, [events, eventId]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between gradient-luxury-hero text-white p-5">
        <div>
          <div className="mb-8 flex items-center gap-3 px-2">
            <div className="gradient-coral flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm ring-1 ring-white/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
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
              className="flex items-center gap-3 rounded-xl bg-white/15 px-3 py-2.5 text-sm font-medium text-white border border-white/20 shadow-sm"
            >
              <CalendarDays className="h-4 w-4 text-teal-200" />
              Events Management
            </Link>
            <Link
              to="/my-bookings"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors"
            >
              <Ticket className="h-4 w-4" />
              User Bookings
            </Link>
            <Link
              to="/events"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors"
            >
              <Globe className="h-4 w-4" />
              Browse Live Site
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
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-white/85 backdrop-blur-md px-4 sm:px-8 py-4">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                to="/admin/events"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Events
              </Link>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-slate-900">
                  Edit Event
                </h1>
                {targetEvent && (
                  <p className="text-xs text-slate-500">
                    Updating {targetEvent.name} ({targetEvent.code})
                  </p>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8">
          {eventsLoading && !targetEvent ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm animate-pulse space-y-4">
              <div className="h-5 w-48 rounded bg-slate-200" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-10 rounded-lg bg-slate-100" />
                <div className="h-10 rounded-lg bg-slate-100" />
              </div>
              <div className="h-28 rounded-lg bg-slate-100" />
            </div>
          ) : !targetEvent ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-4">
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

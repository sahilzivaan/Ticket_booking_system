import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Ticket,
  Globe,
  LogOut,
  Menu,
  X,
  Search,
  Plus,
  Eye,
  Pencil,
  Armchair,
  Trash2,
  Users,
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Flame,
  Image as ImageIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CATEGORY_STYLES } from '../data/mockData';
import SearchableSelect from '../components/SearchableSelect';
import { normalizeEventCode } from '../utils/bookingRules';
import { showConfirmDialog } from '../utils/swal';

const EVENT_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');
const EVENT_STATUSES = ['Trending', 'Upcoming', 'Sold Out'];

const PRESET_COVERS = [
  {
    label: 'Concert',
    url: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Tech Summit',
    url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Business',
    url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Workshop',
    url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80',
  },
];

const STATUS_BADGE_STYLES = {
  Trending: 'bg-orange-50 text-orange-700 border-orange-200',
  Upcoming: 'bg-sky-50 text-sky-700 border-sky-200',
  'Sold Out': 'bg-slate-100 text-slate-600 border-slate-200',
};

const EMPTY_FORM = {
  name: '',
  code: '',
  category: 'Music',
  venue: '',
  date: '',
  time: '07:00 PM',
  price: '',
  totalSeats: '',
  description: '',
  image: PRESET_COVERS[0].url,
  status: 'Upcoming',
};

function Modal({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-2xl', children }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function AdminEventsPage() {
  const {
    user,
    events,
    bookings,
    addEvent,
    updateEvent,
    deleteEvent,
    addSeats,
    logout,
  } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('events');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [seatsTarget, setSeatsTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);

  // Forms state
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [additionalSeats, setAdditionalSeats] = useState('25');

  const stats = useMemo(() => {
    const totalEvents = events.length;
    const upcomingEvents = events.filter(
      (e) => e.status === 'Upcoming' || e.status === 'Trending'
    ).length;
    const totalSeats = events.reduce((acc, e) => acc + (Number(e.totalSeats) || 0), 0);
    const availableSeats = events.reduce(
      (acc, e) => acc + (Number(e.availableSeats) || 0),
      0
    );
    const totalBookings = bookings.length;
    return {
      totalEvents,
      upcomingEvents,
      totalSeats,
      availableSeats,
      totalBookings,
    };
  }, [events, bookings]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      const matchesCat =
        categoryFilter === 'All' || ev.category === categoryFilter;
      const matchesSearch =
        !q ||
        ev.name.toLowerCase().includes(q) ||
        ev.code.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [events, searchQuery, categoryFilter]);

  const openAddModal = () => {
    setFormData({
      ...EMPTY_FORM,
      code: `EVT-${Math.floor(100 + Math.random() * 900)}`,
    });
    setFormErrors({});
    setIsAddOpen(true);
    setMobileMenuOpen(false);
  };

  const openEditModal = (ev) => {
    setEditTarget(ev);
    setFormData({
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
    });
    setFormErrors({});
  };

  const openSeatsModal = (ev) => {
    setSeatsTarget(ev);
    setAdditionalSeats('25');
  };

  const validateForm = (editingId = null) => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Event name is required.';
    const normalizedCode = normalizeEventCode(formData.code);
    if (!normalizedCode) {
      errors.code = 'Event code is required.';
    } else if (
      events.some(
        (ev) => ev.id !== editingId && normalizeEventCode(ev.code) === normalizedCode
      )
    ) {
      errors.code = `Event code "${normalizedCode}" already exists. Use a unique code.`;
    }
    if (!formData.venue.trim()) errors.venue = 'Venue is required.';
    if (!formData.date.trim()) errors.date = 'Event date is required.';
    if (!formData.time.trim()) errors.time = 'Event time is required.';
    if (formData.price === '' || Number(formData.price) < 0 || Number.isNaN(Number(formData.price))) {
      errors.price = 'Enter a valid ticket price.';
    }
    if (
      !formData.totalSeats ||
      Number(formData.totalSeats) <= 0 ||
      Number.isNaN(Number(formData.totalSeats))
    ) {
      errors.totalSeats = 'Total seats must be greater than 0.';
    }
    if (!formData.description.trim()) {
      errors.description = 'Event description is required.';
    }
    if (!formData.image.trim()) {
      errors.image = 'Cover image URL is required.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    const created = addEvent({
      ...formData,
      code: normalizeEventCode(formData.code),
      price: Number(formData.price),
      totalSeats: Number(formData.totalSeats),
      status: 'Upcoming',
    });
    if (created) {
      setIsAddOpen(false);
    }
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editTarget || !validateForm(editTarget.id)) return;
    const updated = updateEvent(editTarget.id, {
      ...formData,
      code: normalizeEventCode(formData.code),
      price: Number(formData.price),
      totalSeats: Number(formData.totalSeats),
    });
    if (updated) {
      setEditTarget(null);
    }
  };

  const handleAddSeatsSubmit = (e) => {
    e.preventDefault();
    const count = Number(additionalSeats);
    if (!seatsTarget || !count || count <= 0) return;
    addSeats(seatsTarget.id, count);
    setSeatsTarget(null);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteEvent(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarItems = [
    {
      id: 'events',
      label: 'Events Management',
      icon: CalendarDays,
      onClick: () => {
        setActiveTab('events');
        setMobileMenuOpen(false);
      },
    },
    {
      id: 'bookings',
      label: 'User Bookings',
      icon: Ticket,
      onClick: () => {
        setActiveTab('bookings');
        setMobileMenuOpen(false);
      },
    },
  ];

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-colors';

  const renderEventFormFields = (isEdit = false) => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Event Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Neon Horizon Festival"
            className={inputClass}
          />
          {formErrors.name && (
            <p className="mt-1 text-xs text-rose-600">{formErrors.name}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Event Code
          </label>
          <input
            type="text"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            placeholder="e.g. EVT-MSC-101"
            className={inputClass}
          />
          {formErrors.code && (
            <p className="mt-1 text-xs text-rose-600">{formErrors.code}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Category
          </label>
          <SearchableSelect
            options={EVENT_CATEGORIES}
            value={formData.category}
            onChange={(val) => setFormData({ ...formData, category: val })}
            placeholder="Select category"
          />
        </div>

        {isEdit ? (
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
              Status
            </label>
            <SearchableSelect
              options={EVENT_STATUSES}
              value={formData.status}
              onChange={(val) => setFormData({ ...formData, status: val })}
              placeholder="Select status"
            />
          </div>
        ) : (
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
              Venue
            </label>
            <input
              type="text"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              placeholder="e.g. Moscone Center, SF"
              className={inputClass}
            />
            {formErrors.venue && (
              <p className="mt-1 text-xs text-rose-600">{formErrors.venue}</p>
            )}
          </div>
        )}
      </div>

      {isEdit && (
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Venue
          </label>
          <input
            type="text"
            value={formData.venue}
            onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
            placeholder="e.g. Moscone Center, SF"
            className={inputClass}
          />
          {formErrors.venue && (
            <p className="mt-1 text-xs text-rose-600">{formErrors.venue}</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Date
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className={inputClass}
          />
          {formErrors.date && (
            <p className="mt-1 text-xs text-rose-600">{formErrors.date}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Time
          </label>
          <input
            type="text"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            placeholder="07:00 PM"
            className={inputClass}
          />
          {formErrors.time && (
            <p className="mt-1 text-xs text-rose-600">{formErrors.time}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Ticket Price ($)
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            placeholder="149"
            className={inputClass}
          />
          {formErrors.price && (
            <p className="mt-1 text-xs text-rose-600">{formErrors.price}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Total Seats
          </label>
          <input
            type="number"
            min="1"
            step="1"
            value={formData.totalSeats}
            onChange={(e) =>
              setFormData({ ...formData, totalSeats: e.target.value })
            }
            placeholder="300"
            className={inputClass}
          />
          {formErrors.totalSeats && (
            <p className="mt-1 text-xs text-rose-600">{formErrors.totalSeats}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
          Event Image URL
        </label>
        <input
          type="url"
          value={formData.image}
          onChange={(e) => setFormData({ ...formData, image: e.target.value })}
          placeholder="https://images.unsplash.com/..."
          className={inputClass}
        />
        {formErrors.image && (
          <p className="mt-1 text-xs text-rose-600">{formErrors.image}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <ImageIcon className="h-3.5 w-3.5" />
            Presets:
          </span>
          {PRESET_COVERS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setFormData({ ...formData, image: preset.url })}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                formData.image === preset.url
                  ? 'border-teal-200 bg-teal-50 text-teal-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
          Event Description
        </label>
        <textarea
          rows={3}
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          placeholder="Describe the experience, lineup, and highlights..."
          className={inputClass}
        />
        {formErrors.description && (
          <p className="mt-1 text-xs text-rose-600">{formErrors.description}</p>
        )}
      </div>
    </div>
  );

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5 text-white">
      <div>
        {/* Brand */}
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="gradient-coral flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm ring-1 ring-white/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-white">
              Pulse<span className="text-amber-300">Stage</span>
            </p>
            <p className="text-[10px] font-medium uppercase tracking-widest text-teal-200/80">
              Admin Console
            </p>
          </div>
        </div>

        {/* Nav Links */}
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-teal-200/70">
          Workspace
        </p>
        <nav className="space-y-1.5">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'border border-white/25 bg-white/15 text-white shadow-sm backdrop-blur-md'
                    : 'border border-transparent text-slate-200/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-amber-300' : 'text-teal-300'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="my-4 border-t border-white/15" />

          <Link
            to="/events"
            className="flex w-full items-center gap-3 rounded-xl border border-transparent px-3.5 py-2.5 text-sm font-medium text-slate-200/80 transition-all hover:bg-white/10 hover:text-white"
          >
            <Globe className="h-4 w-4 shrink-0 text-sky-300" />
            <span>Browse Live Site</span>
          </Link>
        </nav>
      </div>

      {/* Bottom User & Logout */}
      <div className="space-y-3 border-t border-white/15 pt-4">
        <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-2.5">
          <div className="gradient-coral flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ring-1 ring-white/30">
            {user?.initials || 'AR'}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user?.name || 'Admin'}
            </p>
            <p className="truncate text-xs text-teal-200/80">
              {user?.email || 'admin@pulsestage.io'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300/30 bg-rose-500/20 px-3.5 py-2.5 text-sm font-medium text-rose-100 transition-all hover:bg-rose-500/30 cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 gradient-luxury-footer border-r border-white/15 lg:block">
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
            className="relative z-10 w-72 gradient-luxury-footer border-r border-white/15"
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
          <div className="flex items-center gap-2.5">
            <div className="gradient-vibrant flex h-8 w-8 items-center justify-center rounded-lg text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-slate-900">
              PulseStage Admin
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Header Banner */}
          <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-stone-200/80 bg-white/95 p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                <Sparkles className="h-3 w-3 text-amber-500" />
                {activeTab === 'bookings' ? 'Reservations Hub' : 'Control Center'}
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {activeTab === 'bookings' ? 'User Bookings' : 'Events Management'}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {activeTab === 'bookings'
                  ? 'Monitor all attendee reservations and ticket statuses.'
                  : 'Create, inspect, edit, and manage live events and seat inventory.'}
              </p>
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="gradient-coral inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add New Event
            </button>
          </div>

          {/* 4 Dashboard Statistics Cards */}
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-stone-200/80 border-t-2 border-t-teal-500 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Events
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-600">
                  <CalendarDays className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                {stats.totalEvents}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Listed across all categories
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200/80 border-t-2 border-t-indigo-500 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Upcoming Events
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-600">
                  <Flame className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                {stats.upcomingEvents}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Active &amp; open for booking
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200/80 border-t-2 border-t-emerald-500 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Seats
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                  <Armchair className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                {stats.totalSeats.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {stats.availableSeats.toLocaleString()} seats still available
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200/80 border-t-2 border-t-amber-500 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Bookings
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600">
                  <Users className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                {stats.totalBookings}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Customer ticket orders
              </p>
            </div>
          </section>

          {activeTab === 'bookings' ? (
            /* User Bookings Tab View */
            <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-base font-semibold text-slate-900">
                  All User Bookings
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="px-6 py-3.5">Booking ID</th>
                      <th className="px-6 py-3.5">Event</th>
                      <th className="px-6 py-3.5">Attendee</th>
                      <th className="px-6 py-3.5">Date &amp; Time</th>
                      <th className="px-6 py-3.5">Tickets</th>
                      <th className="px-6 py-3.5">Total</th>
                      <th className="px-6 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80">
                    {bookings.map((bk) => {
                      const isConfirmed = bk.status === 'Confirmed';
                      return (
                        <tr
                          key={bk.id}
                          className="transition-colors hover:bg-slate-50/80"
                        >
                          <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-semibold text-slate-700">
                            {bk.id}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-slate-900">
                              {bk.eventName}
                            </p>
                            <p className="text-xs font-mono text-slate-500">
                              {bk.eventCode}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-slate-900">
                              {bk.customerName}
                            </p>
                            <p className="text-xs text-slate-500">
                              {bk.customerEmail}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                            <p>{bk.eventDate}</p>
                            <p className="text-xs text-slate-500">
                              {bk.eventTime}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                            {bk.tickets}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">
                            ${bk.totalAmount.toLocaleString()}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                isConfirmed
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : 'border-rose-200 bg-rose-50 text-rose-700'
                              }`}
                            >
                              {isConfirmed ? (
                                <CheckCircle2 className="h-3 w-3" />
                              ) : (
                                <XCircle className="h-3 w-3" />
                              )}
                              {bk.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            /* Overview / Manage Events View */
            <section className="space-y-4">
              {/* Filter Bar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search events by name, code, or venue..."
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div className="w-full sm:w-56">
                  <SearchableSelect
                    options={CATEGORIES}
                    value={categoryFilter}
                    onChange={setCategoryFilter}
                    placeholder="Filter by category"
                  />
                </div>
              </div>

              {/* Events Table */}
              <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-stone-200 bg-stone-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                      <tr>
                        <th className="px-4 py-3.5">Event</th>
                        <th className="px-3 py-3.5">Category</th>
                        <th className="px-3 py-3.5">Venue</th>
                        <th className="px-3 py-3.5">Date &amp; Time</th>
                        <th className="px-3 py-3.5">Price</th>
                        <th className="px-3 py-3.5">Seats</th>
                        <th className="px-3 py-3.5">Status</th>
                        <th className="sticky right-0 bg-stone-50/95 px-4 py-3.5 text-right backdrop-blur-sm">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/70">
                      {filteredEvents.length === 0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            className="px-6 py-12 text-center text-sm text-slate-500"
                          >
                            No events match your current search or category filter.
                          </td>
                        </tr>
                      ) : (
                        filteredEvents.map((ev) => {
                          const categoryClass =
                            CATEGORY_STYLES[ev.category] || CATEGORY_STYLES.Other;
                          const statusClass =
                            STATUS_BADGE_STYLES[ev.status] ||
                            STATUS_BADGE_STYLES.Upcoming;
                          const seatPct =
                            ev.totalSeats > 0
                              ? Math.round((ev.availableSeats / ev.totalSeats) * 100)
                              : 0;
                          return (
                            <tr
                              key={ev.id}
                              className="group transition-colors hover:bg-teal-50/35"
                            >
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={ev.image}
                                    alt={ev.name}
                                    className="h-11 w-14 shrink-0 rounded-lg border border-stone-200 object-cover"
                                  />
                                  <div className="min-w-0">
                                    <p className="max-w-[175px] truncate font-semibold text-slate-900">
                                      {ev.name}
                                    </p>
                                    <p className="font-mono text-[11px] text-slate-500">
                                      {ev.code}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="whitespace-nowrap px-3 py-3.5">
                                <span
                                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${categoryClass}`}
                                >
                                  {ev.category}
                                </span>
                              </td>
                              <td className="max-w-[140px] truncate px-3 py-3.5 text-xs text-slate-600" title={ev.venue}>
                                {ev.venue}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-700">
                                <div className="font-medium text-slate-900">{ev.date}</div>
                                <div className="text-slate-500">{ev.time}</div>
                              </td>
                              <td className="whitespace-nowrap px-3 py-3.5 font-bold text-slate-900">
                                ${ev.price}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3.5">
                                <div className="text-xs font-medium text-slate-900">
                                  {ev.availableSeats}{' '}
                                  <span className="font-normal text-slate-500">/ {ev.totalSeats}</span>
                                </div>
                                <div className="mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className={`h-full rounded-full ${
                                      ev.availableSeats === 0
                                        ? 'bg-rose-400'
                                        : 'gradient-primary'
                                    }`}
                                    style={{ width: `${seatPct}%` }}
                                  />
                                </div>
                              </td>
                              <td className="whitespace-nowrap px-3 py-3.5">
                                <span
                                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClass}`}
                                >
                                  {ev.status}
                                </span>
                              </td>
                              <td className="sticky right-0 whitespace-nowrap bg-white/95 px-4 py-3.5 text-right backdrop-blur-sm group-hover:bg-teal-50/40">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setViewTarget(ev)}
                                    title="View Event"
                                    aria-label={`View ${ev.name}`}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 transition-colors hover:bg-sky-100 cursor-pointer"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(ev)}
                                    title="Edit Event"
                                    aria-label={`Edit ${ev.name}`}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 transition-colors hover:bg-indigo-100 cursor-pointer"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openSeatsModal(ev)}
                                    title="Add Seats"
                                    aria-label={`Add seats for ${ev.name}`}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 text-teal-700 transition-colors hover:bg-teal-100 cursor-pointer"
                                  >
                                    <Armchair className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const confirmed = await showConfirmDialog({
                                        title: 'Delete this event?',
                                        text: `"${ev.name}" (${ev.code}) will be permanently removed from the catalog.`,
                                        confirmButtonText: 'Yes, Delete Event',
                                        cancelButtonText: 'Cancel',
                                        danger: true,
                                      });
                                      if (confirmed) {
                                        deleteEvent(ev.id);
                                      }
                                    }}
                                    title="Delete Event"
                                    aria-label={`Delete ${ev.name}`}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 transition-colors hover:bg-rose-100 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* 1. Add Event Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Create New Event"
        subtitle="Publish a new live event to the PulseStage catalog."
      >
        <form onSubmit={handleAddSubmit} className="space-y-5">
          {renderEventFormFields(false)}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg gradient-primary px-5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Create Event
            </button>
          </div>
        </form>
      </Modal>

      {/* 2. Edit Event Modal */}
      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Event"
        subtitle={editTarget ? `Updating ${editTarget.name}` : ''}
      >
        <form onSubmit={handleEditSubmit} className="space-y-5">
          {renderEventFormFields(true)}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setEditTarget(null)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg gradient-primary px-5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98]"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* 3. Add Seats Modal */}
      <Modal
        isOpen={Boolean(seatsTarget)}
        onClose={() => setSeatsTarget(null)}
        title="Add Seat Inventory"
        subtitle={seatsTarget?.name}
        maxWidth="max-w-md"
      >
        {seatsTarget && (
          <form onSubmit={handleAddSeatsSubmit} className="space-y-5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Current Available Seats
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {seatsTarget.availableSeats}{' '}
                <span className="text-sm font-normal text-slate-500">
                  / {seatsTarget.totalSeats} total
                </span>
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
                Additional Seats to Add
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={additionalSeats}
                onChange={(e) => setAdditionalSeats(e.target.value)}
                className={inputClass}
              />
              <div className="mt-2.5 flex items-center gap-2">
                {[25, 50, 100].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAdditionalSeats(String(preset))}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      Number(additionalSeats) === preset
                        ? 'border-teal-200 bg-teal-50 text-teal-700'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    +{preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setSeatsTarget(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg gradient-primary px-5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98]"
              >
                Confirm Seats
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* 4. Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Event"
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-5">
            <div className="flex items-start gap-3.5 rounded-xl border border-rose-200 bg-rose-50 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div className="text-sm text-rose-900">
                <p className="font-medium text-rose-900">
                  Are you sure you want to delete &ldquo;{deleteTarget.name}&rdquo;?
                </p>
                <p className="mt-1 text-xs text-rose-700">
                  This action permanently removes the event ({deleteTarget.code}) from the live catalog and cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="inline-flex items-center gap-2 rounded-lg border border-rose-600 bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-rose-700"
              >
                <Trash2 className="h-4 w-4" />
                Confirm Delete
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* 5. View Event Modal */}
      <Modal
        isOpen={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title="Event Preview"
        subtitle={viewTarget?.code}
        maxWidth="max-w-xl"
      >
        {viewTarget && (
          <div className="space-y-5">
            <div className="relative h-52 w-full overflow-hidden rounded-xl border border-slate-200">
              <img
                src={viewTarget.image}
                alt={viewTarget.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-3 top-3 flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium backdrop-blur-md ${
                    CATEGORY_STYLES[viewTarget.category] || CATEGORY_STYLES.Other
                  }`}
                >
                  {viewTarget.category}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium backdrop-blur-md ${
                    STATUS_BADGE_STYLES[viewTarget.status] ||
                    STATUS_BADGE_STYLES.Upcoming
                  }`}
                >
                  {viewTarget.status}
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold tracking-tight text-slate-900">
                {viewTarget.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {viewTarget.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2 text-slate-700">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span>{viewTarget.date}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Clock className="h-4 w-4 text-slate-400" />
                <span>{viewTarget.time}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 sm:col-span-2">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span>{viewTarget.venue}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <DollarSign className="h-4 w-4 text-slate-400" />
                <span>${viewTarget.price} per ticket</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Armchair className="h-4 w-4 text-slate-400" />
                <span>
                  {viewTarget.availableSeats} / {viewTarget.totalSeats} seats available
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewTarget;
                  setViewTarget(null);
                  openEditModal(target);
                }}
                className="inline-flex items-center gap-2 rounded-lg gradient-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95"
              >
                <Pencil className="h-4 w-4" />
                Edit Event
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

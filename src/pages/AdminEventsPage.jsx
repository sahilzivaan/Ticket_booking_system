import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  PlusCircle,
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
  Trending: 'border-violet-500/30 bg-violet-500/15 text-violet-300',
  Upcoming: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  'Sold Out': 'border-rose-500/30 bg-rose-500/15 text-rose-300',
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-100`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-zinc-100">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950/60 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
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

  const [activeTab, setActiveTab] = useState('overview');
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

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Event name is required.';
    if (!formData.code.trim()) errors.code = 'Event code is required.';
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
    addEvent({
      ...formData,
      price: Number(formData.price),
      totalSeats: Number(formData.totalSeats),
      status: 'Upcoming',
    });
    setIsAddOpen(false);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editTarget || !validateForm()) return;
    updateEvent(editTarget.id, {
      ...formData,
      price: Number(formData.price),
      totalSeats: Number(formData.totalSeats),
    });
    setEditTarget(null);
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
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      onClick: () => {
        setActiveTab('overview');
        setMobileMenuOpen(false);
      },
    },
    {
      id: 'manage',
      label: 'Manage Events',
      icon: CalendarDays,
      onClick: () => {
        setActiveTab('manage');
        setMobileMenuOpen(false);
      },
    },
    {
      id: 'add',
      label: 'Add Event',
      icon: PlusCircle,
      onClick: openAddModal,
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
    'w-full rounded-lg border border-zinc-800 bg-zinc-950/80 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-600 transition-colors';

  const renderEventFormFields = (isEdit = false) => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
            <p className="mt-1 text-xs text-rose-400">{formErrors.name}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
            <p className="mt-1 text-xs text-rose-400">{formErrors.code}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
              <p className="mt-1 text-xs text-rose-400">{formErrors.venue}</p>
            )}
          </div>
        )}
      </div>

      {isEdit && (
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
            <p className="mt-1 text-xs text-rose-400">{formErrors.venue}</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
            Date
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className={inputClass}
          />
          {formErrors.date && (
            <p className="mt-1 text-xs text-rose-400">{formErrors.date}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
            <p className="mt-1 text-xs text-rose-400">{formErrors.time}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
            <p className="mt-1 text-xs text-rose-400">{formErrors.price}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
            <p className="mt-1 text-xs text-rose-400">{formErrors.totalSeats}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
          <p className="mt-1 text-xs text-rose-400">{formErrors.image}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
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
                  ? 'border-violet-500/40 bg-violet-500/15 text-violet-300'
                  : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
          <p className="mt-1 text-xs text-rose-400">{formErrors.description}</p>
        )}
      </div>
    </div>
  );

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        {/* Brand */}
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-primary text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-zinc-100">
              PulseStage
            </p>
            <p className="text-xs text-zinc-500">Admin Console</p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="space-y-1.5">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'border border-zinc-700/80 bg-zinc-800/80 text-zinc-100'
                    : 'border border-transparent text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="my-3 border-t border-zinc-800/80" />

          <Link
            to="/events"
            className="flex w-full items-center gap-3 rounded-xl border border-transparent px-3.5 py-2.5 text-sm font-medium text-zinc-400 transition-all hover:bg-zinc-900 hover:text-zinc-200"
          >
            <Globe className="h-4 w-4 shrink-0" />
            <span>Browse Live Site</span>
          </Link>
        </nav>
      </div>

      {/* Bottom User & Logout */}
      <div className="space-y-3 border-t border-zinc-800/80 pt-4">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-700 bg-zinc-800 text-xs font-semibold text-zinc-200">
            {user?.initials || 'AR'}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-100">
              {user?.name || 'Admin'}
            </p>
            <p className="truncate text-xs text-zinc-500">
              {user?.email || 'admin@pulsestage.io'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3.5 py-2.5 text-sm font-medium text-rose-300 transition-all hover:bg-rose-500/10 hover:border-rose-500/30"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-zinc-800/80 bg-zinc-900/40 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm" />
          <aside
            className="relative z-10 w-72 border-r border-zinc-800 bg-zinc-950"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:text-zinc-100"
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
        <header className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-900/60 px-4 py-3.5 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight">
              PulseStage Admin
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                {activeTab === 'bookings'
                  ? 'User Bookings'
                  : activeTab === 'manage'
                  ? 'Manage Events'
                  : 'Admin Overview'}
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                {activeTab === 'bookings'
                  ? 'Monitor all attendee reservations and ticket statuses.'
                  : 'Create, update, and monitor live events and seat inventory.'}
              </p>
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 rounded-lg gradient-primary px-4 py-2.5 text-sm font-medium text-white transition-all hover:opacity-95 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Add Event
            </button>
          </div>

          {/* 4 Dashboard Statistics Cards */}
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Total Events
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-violet-300">
                  <CalendarDays className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-zinc-100">
                {stats.totalEvents}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Listed across all categories
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Upcoming Events
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
                  <Flame className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-zinc-100">
                {stats.upcomingEvents}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Active &amp; open for booking
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Total Seats
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/15 text-blue-300">
                  <Armchair className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-zinc-100">
                {stats.totalSeats.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                {stats.availableSeats.toLocaleString()} seats still available
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Total Bookings
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-300">
                  <Users className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-zinc-100">
                {stats.totalBookings}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Customer ticket orders
              </p>
            </div>
          </section>

          {activeTab === 'bookings' ? (
            /* User Bookings Tab View */
            <section className="overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/60 backdrop-blur-md">
              <div className="border-b border-zinc-800/80 px-6 py-4">
                <h2 className="text-base font-semibold text-zinc-100">
                  All User Bookings
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-zinc-800/80 bg-zinc-950/50 text-xs font-medium uppercase tracking-wider text-zinc-400">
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
                  <tbody className="divide-y divide-zinc-800/60">
                    {bookings.map((bk) => {
                      const isConfirmed = bk.status === 'Confirmed';
                      return (
                        <tr
                          key={bk.id}
                          className="transition-colors hover:bg-zinc-800/40"
                        >
                          <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-semibold text-zinc-200">
                            {bk.id}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-zinc-100">
                              {bk.eventName}
                            </p>
                            <p className="text-xs font-mono text-zinc-500">
                              {bk.eventCode}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-zinc-200">
                              {bk.customerName}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {bk.customerEmail}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-zinc-300">
                            <p>{bk.eventDate}</p>
                            <p className="text-xs text-zinc-500">
                              {bk.eventTime}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 font-medium text-zinc-200">
                            {bk.tickets}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 font-semibold text-zinc-100">
                            ${bk.totalAmount.toLocaleString()}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                isConfirmed
                                  ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                  : 'border-rose-500/30 bg-rose-500/15 text-rose-300'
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
              <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search events by name, code, or venue..."
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950/80 py-2 pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-600"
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
              <div className="overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/60 backdrop-blur-md">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-zinc-800/80 bg-zinc-950/50 text-xs font-medium uppercase tracking-wider text-zinc-400">
                      <tr>
                        <th className="px-5 py-3.5">Event</th>
                        <th className="px-4 py-3.5">Code</th>
                        <th className="px-4 py-3.5">Category</th>
                        <th className="px-4 py-3.5">Venue</th>
                        <th className="px-4 py-3.5">Date &amp; Time</th>
                        <th className="px-4 py-3.5">Price</th>
                        <th className="px-4 py-3.5">Available Seats</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {filteredEvents.length === 0 ? (
                        <tr>
                          <td
                            colSpan={9}
                            className="px-6 py-12 text-center text-sm text-zinc-400"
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
                          return (
                            <tr
                              key={ev.id}
                              className="transition-colors hover:bg-zinc-800/40"
                            >
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={ev.image}
                                    alt={ev.name}
                                    className="h-11 w-16 shrink-0 rounded-lg border border-zinc-800 object-cover"
                                  />
                                  <span className="max-w-[200px] truncate font-medium text-zinc-100">
                                    {ev.name}
                                  </span>
                                </div>
                              </td>
                              <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-zinc-400">
                                {ev.code}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3.5">
                                <span
                                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${categoryClass}`}
                                >
                                  {ev.category}
                                </span>
                              </td>
                              <td className="max-w-[180px] truncate px-4 py-3.5 text-zinc-300">
                                {ev.venue}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3.5 text-zinc-300">
                                <div>{ev.date}</div>
                                <div className="text-xs text-zinc-500">
                                  {ev.time}
                                </div>
                              </td>
                              <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-zinc-100">
                                ${ev.price}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3.5 text-zinc-300">
                                <span className="font-medium text-zinc-100">
                                  {ev.availableSeats}
                                </span>{' '}
                                <span className="text-xs text-zinc-500">
                                  / {ev.totalSeats}
                                </span>
                              </td>
                              <td className="whitespace-nowrap px-4 py-3.5">
                                <span
                                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClass}`}
                                >
                                  {ev.status}
                                </span>
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5 text-right">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setViewTarget(ev)}
                                    title="View Event"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950/60 text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(ev)}
                                    title="Edit Event"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950/60 text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openSeatsModal(ev)}
                                    title="Add Seats"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 transition-colors hover:bg-emerald-500/20"
                                  >
                                    <Armchair className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteTarget(ev)}
                                    title="Delete Event"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 transition-colors hover:bg-rose-500/20"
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
          <div className="flex items-center justify-end gap-3 border-t border-zinc-800/80 pt-4">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg gradient-primary px-5 py-2 text-sm font-medium text-white transition-all hover:opacity-95 active:scale-[0.98]"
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
          <div className="flex items-center justify-end gap-3 border-t border-zinc-800/80 pt-4">
            <button
              type="button"
              onClick={() => setEditTarget(null)}
              className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-2 text-sm font-medium text-zinc-900 transition-all hover:bg-zinc-200 active:scale-[0.98]"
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
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                Current Available Seats
              </p>
              <p className="mt-1 text-2xl font-bold text-zinc-100">
                {seatsTarget.availableSeats}{' '}
                <span className="text-sm font-normal text-zinc-400">
                  / {seatsTarget.totalSeats} total
                </span>
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-400">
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
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    +{preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-zinc-800/80 pt-4">
              <button
                type="button"
                onClick={() => setSeatsTarget(null)}
                className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-2 text-sm font-medium text-zinc-900 transition-all hover:bg-zinc-200 active:scale-[0.98]"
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
            <div className="flex items-start gap-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div className="text-sm text-zinc-200">
                <p className="font-medium text-rose-200">
                  Are you sure you want to delete &ldquo;{deleteTarget.name}&rdquo;?
                </p>
                <p className="mt-1 text-xs text-rose-200/80">
                  This action permanently removes the event ({deleteTarget.code}) from the live catalog and cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/20 px-4 py-2 text-sm font-medium text-rose-200 transition-colors hover:bg-rose-500/30"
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
            <div className="relative h-52 w-full overflow-hidden rounded-xl border border-zinc-800">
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
              <h3 className="text-xl font-bold tracking-tight text-zinc-100">
                {viewTarget.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {viewTarget.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-4 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2 text-zinc-300">
                <Calendar className="h-4 w-4 text-zinc-500" />
                <span>{viewTarget.date}</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <Clock className="h-4 w-4 text-zinc-500" />
                <span>{viewTarget.time}</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300 sm:col-span-2">
                <MapPin className="h-4 w-4 text-zinc-500" />
                <span>{viewTarget.venue}</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <DollarSign className="h-4 w-4 text-zinc-500" />
                <span>${viewTarget.price} per ticket</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <Armchair className="h-4 w-4 text-zinc-500" />
                <span>
                  {viewTarget.availableSeats} / {viewTarget.totalSeats} seats available
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-zinc-800/80 pt-4">
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800"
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
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 transition-all hover:bg-zinc-200"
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

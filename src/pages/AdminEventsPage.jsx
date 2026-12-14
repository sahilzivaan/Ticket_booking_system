import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CATEGORY_STYLES } from '../data/mockData';
import SearchableSelect from '../components/SearchableSelect';
import DataTable from '../components/DataTable';
import AdminEventFormFields, {
  EMPTY_EVENT_FORM,
  validateEventForm,
} from '../components/AdminEventFormFields';
import { normalizeEventCode } from '../utils/bookingRules';
import { showConfirmDialog } from '../utils/swal';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const STATUS_BADGE_STYLES = {
  Trending: 'bg-orange-50 text-orange-700 border-orange-200',
  Upcoming: 'bg-sky-50 text-sky-700 border-sky-200',
  'Sold Out': 'bg-slate-100 text-slate-600 border-slate-200',
};

const BOOKING_STATUS_OPTIONS = ['All', 'Confirmed', 'Cancelled'];

function Modal({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-2xl', children }) {
  useBodyScrollLock(isOpen);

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
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-slate-900/40 p-3 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative max-h-[90vh] w-full min-w-0 ${maxWidth} overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 text-slate-900 shadow-sm`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3 sm:gap-4 border-b border-slate-200 pb-3.5 sm:pb-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 break-words">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-sm text-slate-500 break-words">{subtitle}</p>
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
    deleteEvent,
    addSeats,
    logout,
  } = useApp();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'bookings' ? 'bookings' : 'events';
  const setActiveTab = (tab) => {
    setSearchParams(tab === 'bookings' ? { tab: 'bookings' } : {}, { replace: true });
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useBodyScrollLock(mobileMenuOpen);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [bookingSearchQuery, setBookingSearchQuery] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('All');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [seatsTarget, setSeatsTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);

  // Forms state
  const [formData, setFormData] = useState(EMPTY_EVENT_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [additionalSeats, setAdditionalSeats] = useState('25');
  const [seatsError, setSeatsError] = useState('');
  const [addingSeats, setAddingSeats] = useState(false);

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

  const filteredBookings = useMemo(() => {
    const q = bookingSearchQuery.trim().toLowerCase();
    return bookings.filter((bk) => {
      const matchesStatus =
        bookingStatusFilter === 'All' || bk.status === bookingStatusFilter;
      const matchesSearch =
        !q ||
        String(bk.id || '').toLowerCase().includes(q) ||
        String(bk.eventName || '').toLowerCase().includes(q) ||
        String(bk.eventCode || '').toLowerCase().includes(q) ||
        String(bk.customerName || '').toLowerCase().includes(q) ||
        String(bk.customerEmail || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [bookings, bookingSearchQuery, bookingStatusFilter]);

  const openAddModal = () => {
    setFormData({
      ...EMPTY_EVENT_FORM,
      code: `EVT-${Math.floor(100 + Math.random() * 900)}`,
    });
    setFormErrors({});
    setIsAddOpen(true);
    setMobileMenuOpen(false);
  };

  const openEditPage = (ev) => {
    navigate(`/admin/events/${ev.id}/edit`);
  };

  const openSeatsModal = (ev) => {
    setSeatsTarget(ev);
    setAdditionalSeats('25');
    setSeatsError('');
  };

  const validateForm = () => {
    const errors = validateEventForm(formData, events);
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    const created = await addEvent({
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

  const handleAddSeatsSubmit = async (e) => {
    e.preventDefault();
    if (!seatsTarget || addingSeats) return;
    const count = Number(additionalSeats);
    if (!Number.isInteger(count) || count < 1) {
      setSeatsError('Please enter a whole number of at least 1 seat.');
      return;
    }

    setSeatsError('');
    setAddingSeats(true);
    const result = await addSeats(seatsTarget.id, count);
    setAddingSeats(false);

    if (result?.ok) {
      setSeatsTarget(null);
    } else if (result?.message) {
      setSeatsError(result.message);
    }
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

  const bookingColumns = useMemo(
    () => [
      {
        key: 'id',
        label: 'Booking ID',
        sortable: true,
        cellClassName: 'whitespace-nowrap font-mono text-xs font-semibold text-slate-700',
        render: (bk) => bk.id,
      },
      {
        key: 'eventName',
        label: 'Event',
        sortable: true,
        render: (bk) => (
          <div className="min-w-[160px]">
            <p className="font-medium text-slate-900">{bk.eventName}</p>
            <p className="text-xs font-mono text-slate-500">{bk.eventCode}</p>
          </div>
        ),
      },
      {
        key: 'customerName',
        label: 'Attendee',
        sortable: true,
        render: (bk) => (
          <div className="min-w-[160px]">
            <p className="font-medium text-slate-900">{bk.customerName}</p>
            <p className="text-xs text-slate-500">{bk.customerEmail}</p>
          </div>
        ),
      },
      {
        key: 'eventDate',
        label: 'Date & Time',
        sortable: true,
        sortValue: (bk) => `${bk.eventDate || ''} ${bk.eventTime || ''}`,
        cellClassName: 'whitespace-nowrap text-slate-700',
        render: (bk) => (
          <>
            <p>{bk.eventDate}</p>
            <p className="text-xs text-slate-500">{bk.eventTime}</p>
          </>
        ),
      },
      {
        key: 'tickets',
        label: 'Tickets',
        sortable: true,
        sortValue: (bk) => Number(bk.tickets) || 0,
        cellClassName: 'whitespace-nowrap font-medium text-slate-900',
        render: (bk) => bk.tickets,
      },
      {
        key: 'totalAmount',
        label: 'Total',
        sortable: true,
        sortValue: (bk) => Number(bk.totalAmount) || 0,
        cellClassName: 'whitespace-nowrap font-semibold text-slate-900',
        render: (bk) => `$${Number(bk.totalAmount || 0).toLocaleString()}`,
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        align: 'right',
        cellClassName: 'whitespace-nowrap',
        render: (bk) => {
          const isConfirmed = bk.status === 'Confirmed';
          return (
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
          );
        },
      },
    ],
    []
  );

  const eventColumns = useMemo(
    () => [
      {
        key: 'name',
        label: 'Event',
        sortable: true,
        render: (ev) => (
          <div className="flex items-center gap-3">
            <img
              src={ev.image}
              alt={ev.name}
              className="h-11 w-14 shrink-0 rounded-lg border border-stone-200 object-cover"
            />
            <div className="min-w-0">
              <p className="max-w-[175px] truncate font-semibold text-slate-900" title={ev.name}>
                {ev.name}
              </p>
              <p className="font-mono text-[11px] text-slate-500">{ev.code}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'category',
        label: 'Category',
        sortable: true,
        cellClassName: 'whitespace-nowrap',
        render: (ev) => {
          const categoryClass =
            CATEGORY_STYLES[ev.category] || CATEGORY_STYLES.Other;
          return (
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${categoryClass}`}
            >
              {ev.category}
            </span>
          );
        },
      },
      {
        key: 'venue',
        label: 'Venue',
        sortable: true,
        cellClassName: 'max-w-[160px] truncate text-xs text-slate-600',
        render: (ev) => <span title={ev.venue}>{ev.venue}</span>,
      },
      {
        key: 'date',
        label: 'Date & Time',
        sortable: true,
        sortValue: (ev) => `${ev.date || ''} ${ev.time || ''}`,
        cellClassName: 'whitespace-nowrap text-xs text-slate-700',
        render: (ev) => (
          <>
            <div className="font-medium text-slate-900">{ev.date}</div>
            <div className="text-slate-500">{ev.time}</div>
          </>
        ),
      },
      {
        key: 'price',
        label: 'Price',
        sortable: true,
        sortValue: (ev) => Number(ev.price) || 0,
        cellClassName: 'whitespace-nowrap font-bold text-slate-900',
        render: (ev) => `$${ev.price}`,
      },
      {
        key: 'availableSeats',
        label: 'Seats',
        sortable: true,
        sortValue: (ev) => Number(ev.availableSeats) || 0,
        cellClassName: 'whitespace-nowrap',
        render: (ev) => {
          const seatPct =
            ev.totalSeats > 0
              ? Math.round((ev.availableSeats / ev.totalSeats) * 100)
              : 0;
          return (
            <>
              <div className="text-xs font-medium text-slate-900">
                {ev.availableSeats}{' '}
                <span className="font-normal text-slate-500">
                  / {ev.totalSeats}
                </span>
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
            </>
          );
        },
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        cellClassName: 'whitespace-nowrap',
        render: (ev) => {
          const statusClass =
            STATUS_BADGE_STYLES[ev.status] || STATUS_BADGE_STYLES.Upcoming;
          return (
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClass}`}
            >
              {ev.status}
            </span>
          );
        },
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        sortable: false,
        cellClassName: 'whitespace-nowrap',
        render: (ev) => (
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
              onClick={() => navigate(`/admin/events/${ev.id}/edit`)}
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
        ),
      },
    ],
    [deleteEvent, navigate]
  );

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
      <aside className="hidden w-64 shrink-0 gradient-luxury-footer border-r border-white/15 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col">
        <div className="h-full overflow-y-auto">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm" />
          <aside
            className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto gradient-luxury-footer border-r border-white/15"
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
      <div className="flex-1 min-w-0 lg:pl-64">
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

        <main className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 sm:py-8 lg:px-8">
          {/* Header Banner */}
          <div className="mb-6 sm:mb-8 flex flex-col gap-4 rounded-2xl border border-stone-200/80 bg-white/95 p-4 sm:p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                <Sparkles className="h-3 w-3 shrink-0 text-amber-500" />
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
              className="gradient-coral inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add New Event
            </button>
          </div>

          {/* 4 Dashboard Statistics Cards */}
          <section className="mb-6 sm:mb-8 grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
            <div className="min-w-0 rounded-2xl border border-stone-200/80 border-t-2 border-t-teal-500 bg-white p-3.5 sm:p-5 shadow-sm transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Events
                </span>
                <span className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-600">
                  <CalendarDays className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
              </div>
              <p className="mt-2.5 sm:mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {stats.totalEvents}
              </p>
              <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                Listed across all categories
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-stone-200/80 border-t-2 border-t-indigo-500 bg-white p-3.5 sm:p-5 shadow-sm transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Upcoming Events
                </span>
                <span className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-600">
                  <Flame className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
              </div>
              <p className="mt-2.5 sm:mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {stats.upcomingEvents}
              </p>
              <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                Active &amp; open for booking
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-stone-200/80 border-t-2 border-t-emerald-500 bg-white p-3.5 sm:p-5 shadow-sm transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Seats
                </span>
                <span className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                  <Armchair className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
              </div>
              <p className="mt-2.5 sm:mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {stats.totalSeats.toLocaleString()}
              </p>
              <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                {stats.availableSeats.toLocaleString()} seats still available
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-stone-200/80 border-t-2 border-t-amber-500 bg-white p-3.5 sm:p-5 shadow-sm transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Bookings
                </span>
                <span className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
              </div>
              <p className="mt-2.5 sm:mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {stats.totalBookings}
              </p>
              <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                Customer ticket orders
              </p>
            </div>
          </section>

          {activeTab === 'bookings' ? (
            /* User Bookings Tab View */
            <section className="space-y-4">
              <DataTable
                columns={bookingColumns}
                data={filteredBookings}
                keyExtractor={(bk) => bk.id}
                itemLabel="bookings"
                tableMinWidth="min-w-[920px]"
                resetPageKey={`${bookingSearchQuery}|${bookingStatusFilter}`}
                header={
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        All User Bookings
                      </h2>
                      <p className="text-xs text-slate-500">
                        Track ticket reservations, attendee details, and payment totals.
                      </p>
                    </div>
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {filteredBookings.length} total
                    </span>
                  </div>
                }
                toolbar={
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 min-w-0">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={bookingSearchQuery}
                        onChange={(e) => setBookingSearchQuery(e.target.value)}
                        placeholder="Search by booking ID, event, or attendee..."
                        className="w-full min-w-0 rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                    <div className="w-full sm:w-48 shrink-0">
                      <SearchableSelect
                        options={BOOKING_STATUS_OPTIONS}
                        value={bookingStatusFilter}
                        onChange={setBookingStatusFilter}
                        placeholder="Filter by status"
                      />
                    </div>
                  </div>
                }
                emptyState={
                  bookings.length === 0
                    ? {
                        icon: Ticket,
                        title: 'No customer bookings yet',
                        description:
                          'When attendees reserve tickets for your events, their booking ID, event details, and payment status will appear here.',
                      }
                    : {
                        icon: Search,
                        title: 'No bookings match your filters',
                        description:
                          'Try adjusting your search query or status filter to locate the booking you are looking for.',
                        action: (
                          <button
                            type="button"
                            onClick={() => {
                              setBookingSearchQuery('');
                              setBookingStatusFilter('All');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                          >
                            Clear Filters
                          </button>
                        ),
                      }
                }
                renderMobileCard={(bk) => {
                  const isConfirmed = bk.status === 'Confirmed';
                  return (
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-700">
                          {bk.id}
                        </span>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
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
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 break-words">
                          {bk.eventName}
                        </p>
                        <p className="text-xs font-mono text-slate-500">
                          {bk.eventCode}
                        </p>
                      </div>

                      <div className="min-w-0 text-xs">
                        <p className="font-medium text-slate-900 break-words">
                          {bk.customerName}
                        </p>
                        <p className="text-slate-500 break-all">
                          {bk.customerEmail}
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-2.5 text-xs">
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-wider text-slate-400">
                            Date
                          </p>
                          <p className="font-medium text-slate-800">{bk.eventDate}</p>
                          <p className="text-slate-500">{bk.eventTime}</p>
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-slate-400">
                            Tickets
                          </p>
                          <p className="font-semibold text-slate-900">{bk.tickets}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] uppercase tracking-wider text-slate-400">
                            Total
                          </p>
                          <p className="font-semibold text-slate-900">
                            ${Number(bk.totalAmount || 0).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
            </section>
          ) : (
            /* Overview / Manage Events View */
            <section className="space-y-4">
              <DataTable
                columns={eventColumns}
                data={filteredEvents}
                keyExtractor={(ev) => ev.id}
                itemLabel="events"
                tableMinWidth="min-w-[980px]"
                rowHoverClassName="hover:bg-teal-50/40"
                stickyCellHoverClassName="group-hover:bg-teal-50"
                resetPageKey={`${searchQuery}|${categoryFilter}`}
                header={
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        All Events
                      </h2>
                      <p className="text-xs text-slate-500">
                        Manage event listings, seat capacity, pricing, and availability.
                      </p>
                    </div>
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {filteredEvents.length} events
                    </span>
                  </div>
                }
                toolbar={
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 min-w-0">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search events by name, code, or venue..."
                        className="w-full min-w-0 rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                    <div className="w-full sm:w-56 shrink-0">
                      <SearchableSelect
                        options={CATEGORIES}
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                        placeholder="Filter by category"
                      />
                    </div>
                  </div>
                }
                emptyState={
                  events.length === 0
                    ? {
                        icon: CalendarDays,
                        title: 'No events in your catalog',
                        description:
                          'Create your first event to start managing schedules, ticket pricing, and seat inventory.',
                        action: (
                          <button
                            type="button"
                            onClick={openAddModal}
                            className="gradient-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:opacity-95 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add New Event
                          </button>
                        ),
                      }
                    : {
                        icon: Search,
                        title: 'No events match your filters',
                        description:
                          'No events matched your current search query or category filter. Clear your filters to view all events.',
                        action: (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setCategoryFilter('All');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                          >
                            Clear Filters
                          </button>
                        ),
                      }
                }
                renderMobileCard={(ev) => {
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
                    <div className="p-4 space-y-3.5">
                      <div className="flex items-start gap-3">
                        <img
                          src={ev.image}
                          alt={ev.name}
                          className="h-14 w-16 shrink-0 rounded-lg border border-stone-200 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-1.5">
                            <p className="font-semibold text-slate-900 break-words">
                              {ev.name}
                            </p>
                            <span
                              className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusClass}`}
                            >
                              {ev.status}
                            </span>
                          </div>
                          <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                            {ev.code}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${categoryClass}`}
                            >
                              {ev.category}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-1.5 text-xs text-slate-600">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="min-w-0 break-words">{ev.venue}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-stone-200/70 bg-stone-50/70 p-3 text-xs">
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-wider text-slate-400">
                            Date &amp; Time
                          </p>
                          <p className="font-medium text-slate-900">{ev.date}</p>
                          <p className="text-slate-500">{ev.time}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] uppercase tracking-wider text-slate-400">
                            Ticket Price
                          </p>
                          <p className="text-sm font-bold text-slate-900">
                            ${ev.price}
                          </p>
                        </div>
                        <div className="col-span-2 pt-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500">Available Seats</span>
                            <span className="font-semibold text-slate-900">
                              {ev.availableSeats}{' '}
                              <span className="font-normal text-slate-500">
                                / {ev.totalSeats}
                              </span>
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                            <div
                              className={`h-full rounded-full ${
                                ev.availableSeats === 0
                                  ? 'bg-rose-400'
                                  : 'gradient-primary'
                              }`}
                              style={{ width: `${seatPct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => setViewTarget(ev)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-medium text-sky-700 transition-colors hover:bg-sky-100 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/events/${ev.id}/edit`)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openSeatsModal(ev)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-medium text-teal-700 transition-colors hover:bg-teal-100 cursor-pointer"
                        >
                          <Armchair className="h-3.5 w-3.5" />
                          Add Seats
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
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                }}
              />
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
          <AdminEventFormFields
            formData={formData}
            setFormData={setFormData}
            formErrors={formErrors}
          />
          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg gradient-primary px-5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Create Event
            </button>
          </div>
        </form>
      </Modal>

      {/* 2. Add Seats Modal */}
      <Modal
        isOpen={Boolean(seatsTarget)}
        onClose={() => {
          if (!addingSeats) {
            setSeatsTarget(null);
          }
        }}
        title="Add Seat Inventory"
        subtitle={seatsTarget?.name}
        maxWidth="max-w-md"
      >
        {seatsTarget && (() => {
          const parsedCount = Number(additionalSeats);
          const hasValidPreview = Number.isInteger(parsedCount) && parsedCount >= 1;
          return (
            <form onSubmit={handleAddSeatsSubmit} className="space-y-5">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Current Available Seats
                </p>
                <div className="mt-1 flex flex-wrap items-baseline gap-2">
                  <p className="text-2xl font-bold text-slate-900">
                    {seatsTarget.availableSeats}{' '}
                    <span className="text-sm font-normal text-slate-500">
                      / {seatsTarget.totalSeats} total
                    </span>
                  </p>
                  {hasValidPreview && (
                    <span className="text-xs font-semibold text-teal-700">
                      → {seatsTarget.availableSeats + parsedCount} /{' '}
                      {seatsTarget.totalSeats + parsedCount}
                    </span>
                  )}
                </div>
                {seatsTarget.status === 'Sold Out' && (
                  <p className="mt-1.5 text-xs text-teal-700">
                    Adding seats will reopen this Sold Out event as Upcoming.
                  </p>
                )}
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
                  onChange={(e) => {
                    setAdditionalSeats(e.target.value);
                    if (seatsError) setSeatsError('');
                  }}
                  disabled={addingSeats}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 disabled:cursor-not-allowed disabled:bg-slate-50"
                />
                {seatsError && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">
                    {seatsError}
                  </p>
                )}
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {[25, 50, 100].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      disabled={addingSeats}
                      onClick={() => {
                        setAdditionalSeats(String(preset));
                        if (seatsError) setSeatsError('');
                      }}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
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

              <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
                <button
                  type="button"
                  disabled={addingSeats}
                  onClick={() => setSeatsTarget(null)}
                  className="w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingSeats}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg gradient-primary px-5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {addingSeats ? 'Adding...' : 'Confirm Seats'}
                </button>
              </div>
            </form>
          );
        })()}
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

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-rose-600 bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-rose-700"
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
            <div className="relative h-44 sm:h-52 w-full overflow-hidden rounded-xl border border-slate-200">
              <img
                src={viewTarget.image}
                alt={viewTarget.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-3 top-3 right-3 flex flex-wrap items-center gap-2">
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
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 break-words">
                {viewTarget.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 break-words">
                {viewTarget.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 sm:p-4 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2 text-slate-700 min-w-0">
                <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                <span>{viewTarget.date}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 min-w-0">
                <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                <span>{viewTarget.time}</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700 sm:col-span-2 min-w-0">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <span className="min-w-0 break-words">{viewTarget.venue}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 min-w-0">
                <DollarSign className="h-4 w-4 shrink-0 text-slate-400" />
                <span>${viewTarget.price} per ticket</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 min-w-0">
                <Armchair className="h-4 w-4 shrink-0 text-slate-400" />
                <span>
                  {viewTarget.availableSeats} / {viewTarget.totalSeats} seats available
                </span>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                className="w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewTarget;
                  setViewTarget(null);
                  openEditPage(target);
                }}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg gradient-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:opacity-95"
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

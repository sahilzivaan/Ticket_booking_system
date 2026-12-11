import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Flame,
  Calendar,
  MapPin,
  SlidersHorizontal,
  RotateCcw,
  Ticket,
  ArrowUpRight,
  SearchX,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import EventCard from '../components/EventCard';
import BookingModal from '../components/BookingModal';
import SearchableSelect from '../components/SearchableSelect';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CATEGORY_STYLES } from '../data/mockData';

const MAX_PRICE_LIMIT = 350;

export default function EventsPage() {
  const { user, events } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramCategory = searchParams.get('category');
  const selectedCategory =
    paramCategory && CATEGORIES.includes(paramCategory) ? paramCategory : 'All';

  const setSelectedCategory = (cat) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (!cat || cat === 'All') {
        next.delete('category');
      } else {
        next.set('category', cat);
      }
      return next;
    });
  };

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVenue, setSelectedVenue] = useState('All Venues');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_LIMIT);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const resultsRef = useRef(null);

  useEffect(() => {
    if (paramCategory) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [paramCategory]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const venueOptions = useMemo(() => {
    const uniqueVenues = Array.from(new Set(events.map((ev) => ev.venue))).sort();
    return ['All Venues', ...uniqueVenues];
  }, [events]);

  const featuredEvents = useMemo(() => {
    return events.filter((ev) => ev.featured || ev.status === 'Trending').slice(0, 3);
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      if (q) {
        const matchesText =
          ev.name.toLowerCase().includes(q) ||
          ev.venue.toLowerCase().includes(q) ||
          ev.category.toLowerCase().includes(q) ||
          ev.code.toLowerCase().includes(q);
        if (!matchesText) return false;
      }

      if (selectedCategory !== 'All' && ev.category !== selectedCategory) {
        return false;
      }

      if (selectedVenue !== 'All Venues' && ev.venue !== selectedVenue) {
        return false;
      }

      if (fromDate && ev.date < fromDate) {
        return false;
      }

      if (toDate && ev.date > toDate) {
        return false;
      }

      if (ev.price > maxPrice) {
        return false;
      }

      return true;
    });
  }, [events, searchQuery, selectedCategory, selectedVenue, fromDate, toDate, maxPrice]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(searchInput) ||
    selectedCategory !== 'All' ||
    selectedVenue !== 'All Venues' ||
    Boolean(fromDate) ||
    Boolean(toDate) ||
    maxPrice < MAX_PRICE_LIMIT;

  const handleHeroSearch = (e) => {
    e.preventDefault();
    setSearchQuery(searchInput);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSearchInputChange = (val) => {
    setSearchInput(val);
    setSearchQuery(val);
  };

  const handleClearFilters = () => {
    setIsLoading(true);
    setSearchInput('');
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedVenue('All Venues');
    setFromDate('');
    setToDate('');
    setMaxPrice(MAX_PRICE_LIMIT);
    setTimeout(() => setIsLoading(false), 300);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Dashboard Header & Promotional Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-600 via-sky-600 to-cyan-600 border border-teal-500/20 shadow-sm p-6 sm:p-8 text-white">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-orange-400/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-cyan-300/25 blur-3xl" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/15 text-white border border-white/25 backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                  Welcome back, {user?.name || 'Explorer'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/15 text-white border border-white/25 backdrop-blur-md">
                  {events.length} Live Experiences
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
                Discover <span className="text-amber-200">Extraordinary</span> Live Events
              </h1>
              <p className="text-sm sm:text-base text-white/90 max-w-xl">
                Browse sold-out-fast concerts, flagship tech summits, sports showcases, and hands-on workshops with instant QR passes.
              </p>
            </div>

            {/* Hero Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="w-full lg:w-[440px] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => handleSearchInputChange(e.target.value)}
                  placeholder="Search concerts, summits, venues..."
                  className="w-full bg-white/95 border border-white/40 rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/30 transition-colors shadow-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-sm transition-all active:scale-[0.98] shrink-0 cursor-pointer"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </form>
          </div>
        </section>

        {/* Featured / Trending Events Highlight Section */}
        {featuredEvents.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 border border-orange-200">
                  <Flame className="h-4 w-4 text-orange-500" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                    Featured &amp; Trending
                  </h2>
                  <p className="text-xs text-slate-500">
                    High-demand passes selling quickly this week
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {featuredEvents.map((ev) => {
                const isSoldOut = ev.availableSeats === 0 || ev.status === 'Sold Out';
                return (
                  <div
                    key={ev.id}
                    className="group relative overflow-hidden rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:border-teal-300 transition-all duration-200 flex flex-col"
                  >
                    <div className="relative h-36 overflow-hidden">
                      <img
                        src={ev.image}
                        alt={ev.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/20 to-transparent" />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border backdrop-blur-md ${
                            CATEGORY_STYLES[ev.category] || CATEGORY_STYLES.Other
                          }`}
                        >
                          {ev.category}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/90 text-orange-600 border border-orange-200 backdrop-blur-md">
                          <Flame className="h-3 w-3" />
                          {ev.status}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="text-base font-semibold tracking-tight text-slate-900 line-clamp-1">
                          {ev.name}
                        </h3>
                        <div className="mt-2 space-y-1 text-xs text-slate-500">
                          <p className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                            <span>
                              {ev.date} · {ev.time}
                            </span>
                          </p>
                          <p className="flex items-center gap-1.5 truncate">
                            <MapPin className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                            <span className="truncate">{ev.venue}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <div>
                          <span className="text-lg font-bold tracking-tight text-slate-900">
                            ${ev.price}
                          </span>
                          <span className="text-xs text-slate-500 ml-1">/ pass</span>
                        </div>
                        <button
                          type="button"
                          disabled={isSoldOut}
                          onClick={() => setSelectedEvent(ev)}
                          className="inline-flex items-center gap-1.5 gradient-primary text-white hover:opacity-95 disabled:bg-slate-200 disabled:bg-none disabled:text-slate-400 px-3.5 py-1.5 rounded-lg text-xs font-medium shadow-sm transition-all active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed"
                        >
                          {isSoldOut ? 'Sold Out' : 'Book Now'}
                          {!isSoldOut && <ArrowUpRight className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Category Filter Pills */}
        <section ref={resultsRef} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                    active
                      ? 'gradient-primary text-white border-transparent shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Search & Filters Panel */}
          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-teal-600" />
                <h2 className="text-sm font-semibold tracking-tight text-slate-900">
                  Filter &amp; Refine Events
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">
                  Showing <strong className="text-slate-900">{filteredEvents.length}</strong> of{' '}
                  {events.length} events
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm transition-all cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              {/* Event Name Search */}
              <div className="lg:col-span-2 space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  Search Event Name
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => handleSearchInputChange(e.target.value)}
                    placeholder="Filter by name, code, venue..."
                    className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/30 transition-colors"
                  />
                </div>
              </div>

              {/* Venue SearchableSelect */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">Venue</label>
                <SearchableSelect
                  options={venueOptions}
                  value={selectedVenue}
                  onChange={setSelectedVenue}
                  placeholder="All Venues"
                />
              </div>

              {/* Category SearchableSelect */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">Category</label>
                <SearchableSelect
                  options={CATEGORIES}
                  value={selectedCategory}
                  onChange={setSelectedCategory}
                  placeholder="All Categories"
                />
              </div>

              {/* Date Range: From & To */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/30 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/30 transition-colors"
                />
              </div>
            </div>

            {/* Price Range Slider */}
            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1 max-w-md">
                <Ticket className="h-4 w-4 text-teal-600 shrink-0" />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">Max Ticket Price</span>
                    <span className="font-semibold text-slate-900">
                      ${maxPrice} {maxPrice === MAX_PRICE_LIMIT ? '(Any)' : ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={MAX_PRICE_LIMIT}
                    step={5}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>$0</span>
                    <span>${MAX_PRICE_LIMIT}</span>
                  </div>
                </div>
              </div>

              {!hasActiveFilters && (
                <p className="text-xs text-slate-500">
                  Tip: Use the venue or category search dropdowns for instant filtering.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Events Grid / Loading Skeleton / Empty State */}
        <section>
          {isLoading ? (
            <LoadingSkeleton count={6} />
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-12 text-center flex flex-col items-center justify-center space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 border border-slate-200">
                <SearchX className="h-6 w-6 text-slate-400" />
              </div>
              <div className="space-y-1 max-w-md">
                <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                  No events match your filters
                </h3>
                <p className="text-sm text-slate-500">
                  Try widening your date range, increasing the max price slider, or clearing active filters.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-2 gradient-primary text-white hover:opacity-95 px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-all active:scale-[0.98] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onBook={(ev) => setSelectedEvent(ev)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Booking Modal */}
      <BookingModal
        event={selectedEvent}
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
      />

      <Footer />
    </div>
  );
}

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Crown,
  Flame,
  Calendar,
  MapPin,
  SlidersHorizontal,
  RotateCcw,
  Ticket,
  ArrowUpRight,
  SearchX,
  ShieldCheck,
  Zap,
  Compass,
  Headphones,
  AlertCircle,
  RefreshCw,
  ChevronDown,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import EventCard from '../components/EventCard';
import BookingModal from '../components/BookingModal';
import SearchableSelect from '../components/SearchableSelect';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CATEGORY_STYLES } from '../data/mockData';
import { isEventPast, parseEventDateTime } from '../utils/bookingRules';

const MAX_PRICE_LIMIT = 350;

const LUXURY_PERKS = [
  {
    title: 'Curated Venues',
    subtitle: 'Handpicked iconic halls & arenas',
    icon: Compass,
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200/80',
  },
  {
    title: 'Instant Digital Passes',
    subtitle: 'QR-verified entry in seconds',
    icon: Zap,
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  },
  {
    title: 'Verified Organizers',
    subtitle: '100% authentic primary allocations',
    icon: ShieldCheck,
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  {
    title: '24/7 Concierge',
    subtitle: 'Dedicated priority guest support',
    icon: Headphones,
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200/80',
  },
];

export default function EventsPage() {
  const { user, events, eventsLoading, eventsError, fetchEvents, searchEvents } = useApp();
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
  const [maxPrice, setMaxPrice] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [apiSearchResults, setApiSearchResults] = useState(null);

  const resultsRef = useRef(null);

  useEffect(() => {
    if (paramCategory) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [paramCategory]);

  const upcomingEvents = useMemo(() => {
    return events
      .filter((ev) => !isEventPast(ev))
      .sort((a, b) => {
        const timeA = parseEventDateTime(a.date, a.time)?.getTime() ?? Number.MAX_SAFE_INTEGER;
        const timeB = parseEventDateTime(b.date, b.time)?.getTime() ?? Number.MAX_SAFE_INTEGER;
        return timeA - timeB;
      });
  }, [events]);

  const maxPriceLimit = useMemo(() => {
    const highest = upcomingEvents.reduce(
      (max, ev) => Math.max(max, Number(ev.price) || 0),
      MAX_PRICE_LIMIT
    );
    return Math.ceil(highest / 5) * 5;
  }, [upcomingEvents]);

  const effectiveMaxPrice = maxPrice ?? maxPriceLimit;

  const venueOptions = useMemo(() => {
    const uniqueVenues = Array.from(new Set(upcomingEvents.map((ev) => ev.venue))).sort();
    return ['All Venues', ...uniqueVenues];
  }, [upcomingEvents]);

  const featuredEvents = useMemo(() => {
    return upcomingEvents.filter((ev) => ev.featured || ev.status === 'Trending').slice(0, 3);
  }, [upcomingEvents]);

  const spotlightEvent = featuredEvents[0] || upcomingEvents[0] || null;
  const isSpotlightSoldOut =
    spotlightEvent && (spotlightEvent.availableSeats === 0 || spotlightEvent.status === 'Sold Out');

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return upcomingEvents.filter((ev) => {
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

      if (ev.price > effectiveMaxPrice) {
        return false;
      }

      return true;
    });
  }, [
    upcomingEvents,
    searchQuery,
    selectedCategory,
    selectedVenue,
    fromDate,
    toDate,
    effectiveMaxPrice,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(searchInput) ||
    selectedCategory !== 'All' ||
    selectedVenue !== 'All Venues' ||
    Boolean(fromDate) ||
    Boolean(toDate) ||
    (maxPrice !== null && maxPrice < maxPriceLimit);

  useEffect(() => {
    if (!hasActiveFilters) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const results = await searchEvents(
          {
            search: searchQuery.trim(),
            category: selectedCategory,
            venue: selectedVenue,
            fromDate,
            toDate,
            maxPrice: maxPrice !== null && maxPrice < maxPriceLimit ? maxPrice : undefined,
          },
          controller.signal
        );
        setApiSearchResults(results);
      } catch (error) {
        if (error?.name !== 'AbortError') {
          setApiSearchResults(null);
        }
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    hasActiveFilters,
    searchEvents,
    searchQuery,
    selectedCategory,
    selectedVenue,
    fromDate,
    toDate,
    maxPrice,
    maxPriceLimit,
  ]);

  const displayedEvents = useMemo(() => {
    if (!hasActiveFilters || apiSearchResults === null) {
      return filteredEvents;
    }
    const localById = new Map(events.map((ev) => [ev.id, ev]));
    return apiSearchResults.map((ev) => localById.get(ev.id) || ev);
  }, [hasActiveFilters, apiSearchResults, filteredEvents, events]);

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
    setSearchInput('');
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedVenue('All Venues');
    setFromDate('');
    setToDate('');
    setMaxPrice(null);
    setApiSearchResults(null);
  };

  const leadFeatured = featuredEvents[0] || null;
  const secondaryFeatured = featuredEvents.slice(1);

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* 1. Luxury Split-Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl gradient-luxury-hero border border-white/20 shadow-sm p-5 sm:p-8 lg:p-10 text-white">
          {/* Subtle Ambient Light Orbs */}
          <div className="pointer-events-none absolute -top-28 -right-20 h-80 w-80 rounded-full bg-rose-400/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-teal-300/25 blur-3xl" />
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-amber-300/15 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Editorial Headline & Frosted Search */}
            <div className={`${spotlightEvent ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-5`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/15 text-white border border-white/25 backdrop-blur-md max-w-full">
                  <Crown className="h-3.5 w-3.5 text-amber-200 shrink-0" />
                  <span className="truncate">Welcome back, {user?.name || 'Explorer'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/15 text-white border border-white/25 backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-teal-200 shrink-0" />
                  {events.length} Curated Live Experiences
                </span>
              </div>

              <div className="space-y-2.5">
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.15] sm:leading-[1.12]">
                  Discover <span className="text-amber-200">Extraordinary</span> Live Moments
                </h1>
                <p className="text-sm sm:text-base text-white/90 max-w-xl leading-relaxed">
                  Private concerts, flagship summits, championship showcases, and masterclasses — reserved effortlessly with instant digital passes.
                </p>
              </div>

              {/* Sleek Frosted-White Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="w-full max-w-2xl bg-white/95 rounded-2xl p-1.5 sm:p-2 shadow-sm border border-white/60 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <div className="relative flex-1 min-w-0">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => handleSearchInputChange(e.target.value)}
                    placeholder="Search concerts, summits, venues, or codes..."
                    className="w-full bg-transparent rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] gradient-coral text-white hover:opacity-95 px-6 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all active:scale-[0.98] shrink-0 cursor-pointer"
                >
                  <Search className="h-4 w-4" />
                  Search
                </button>
              </form>
            </div>

            {/* Right Column (lg:): VIP Spotlight Card */}
            {spotlightEvent && (
              <div className="hidden lg:block lg:col-span-5">
                <div className="bg-white/15 backdrop-blur-xl border border-white/25 rounded-2xl p-4 text-white space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-400/20 text-amber-100 border border-amber-300/30">
                      <Crown className="h-3 w-3 text-amber-200" />
                      VIP Spotlight
                    </span>
                    <span className="text-xs font-medium text-white/80">
                      {spotlightEvent.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-white/20">
                      <img
                        src={spotlightEvent.image}
                        alt={spotlightEvent.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <h2 className="text-base font-semibold tracking-tight text-white line-clamp-2">
                        {spotlightEvent.name}
                      </h2>
                      <p className="flex items-center gap-1.5 text-xs text-white/85">
                        <Calendar className="h-3.5 w-3.5 text-amber-200 shrink-0" />
                        <span className="truncate">
                          {spotlightEvent.date} · {spotlightEvent.time}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-white/80 truncate">
                        <MapPin className="h-3.5 w-3.5 text-teal-200 shrink-0" />
                        <span className="truncate">{spotlightEvent.venue}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/20">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-white/70 block">
                        Starting from
                      </span>
                      <span className="text-xl font-bold tracking-tight text-white">
                        ${spotlightEvent.price}
                      </span>
                      <span className="text-xs text-white/75 ml-1">/ pass</span>
                    </div>
                    <button
                      type="button"
                      disabled={isSpotlightSoldOut}
                      onClick={() => setSelectedEvent(spotlightEvent)}
                      className="inline-flex items-center gap-1.5 bg-white text-slate-900 hover:bg-amber-50 disabled:bg-white/40 disabled:text-white/70 px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed"
                    >
                      {isSpotlightSoldOut ? 'Sold Out' : 'Reserve Spot'}
                      {!isSpotlightSoldOut && <ArrowUpRight className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 2. Luxury Trust & Perks Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {LUXURY_PERKS.map((perk) => {
            const Icon = perk.icon;
            return (
              <div
                key={perk.title}
                className="group bg-white/85 backdrop-blur-md border border-stone-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5 transition-all duration-200 hover:bg-white hover:border-teal-200/90 hover:-translate-y-0.5"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border shadow-2xs transition-transform duration-200 group-hover:scale-105 ${perk.badgeClass}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold tracking-tight text-slate-900 truncate">
                    {perk.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 leading-snug line-clamp-2 sm:line-clamp-1">
                    {perk.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* 3. Asymmetric Bento Featured & Trending Section */}
        {leadFeatured && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 border border-rose-200/80 shadow-2xs">
                  <Flame className="h-4.5 w-4.5 text-rose-600" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                    Featured &amp; Trending
                  </h2>
                  <p className="text-xs text-slate-500">
                    Editorial picks &amp; high-demand passes selling quickly this week
                  </p>
                </div>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/85 border border-stone-200/80 text-slate-600 shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                Curated Selection
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              {/* Large Editorial Lead Card */}
              {(() => {
                const isSoldOut =
                  leadFeatured.availableSeats === 0 || leadFeatured.status === 'Sold Out';
                return (
                  <div
                    className={`${
                      secondaryFeatured.length > 0 ? 'lg:col-span-7 xl:col-span-8' : 'lg:col-span-12'
                    } group relative overflow-hidden rounded-2xl bg-white/95 border border-stone-200/80 shadow-sm hover:border-teal-300/90 hover:shadow-md transition-all duration-200 grid grid-cols-1 md:grid-cols-12`}
                  >
                    <div className="relative md:col-span-6 h-52 sm:h-60 md:h-auto md:min-h-[260px] overflow-hidden">
                      <img
                        src={leadFeatured.image}
                        alt={leadFeatured.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent" />
                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border backdrop-blur-md ${
                            CATEGORY_STYLES[leadFeatured.category] || CATEGORY_STYLES.Other
                          }`}
                        >
                          {leadFeatured.category}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/95 text-rose-600 border border-rose-200 shadow-xs">
                          <Flame className="h-3 w-3" />
                          {leadFeatured.status}
                        </span>
                      </div>

                      <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-900/65 text-white border border-white/20 backdrop-blur-md">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isSoldOut ? 'bg-rose-400' : 'bg-emerald-400'
                            }`}
                          />
                          {isSoldOut
                            ? 'Sold Out'
                            : `${leadFeatured.availableSeats} seats remaining`}
                        </span>
                      </div>
                    </div>

                    <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-5">
                      <div className="space-y-3">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-teal-50 text-teal-700 border border-teal-200/80">
                          <Crown className="h-3 w-3 text-teal-600" />
                          Editor&apos;s Premiere Pick
                        </span>
                        <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 leading-snug">
                          {leadFeatured.name}
                        </h3>
                        {leadFeatured.description && (
                          <p className="text-xs sm:text-[13px] text-slate-500 line-clamp-2 leading-relaxed">
                            {leadFeatured.description}
                          </p>
                        )}
                        <div className="space-y-2 pt-1 text-xs text-slate-600">
                          <p className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                            <span>
                              {leadFeatured.date} · {leadFeatured.time}
                            </span>
                          </p>
                          <p className="flex items-center gap-2 min-w-0">
                            <MapPin className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                            <span className="truncate">{leadFeatured.venue}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-200/70">
                        <div>
                          <span className="text-2xl font-bold tracking-tight text-slate-900">
                            ${leadFeatured.price}
                          </span>
                          <span className="text-xs text-slate-500 ml-1">/ pass</span>
                        </div>
                        <button
                          type="button"
                          disabled={isSoldOut}
                          onClick={() => setSelectedEvent(leadFeatured)}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] gradient-primary text-white hover:opacity-95 disabled:bg-slate-200 disabled:bg-none disabled:text-slate-400 px-5 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed"
                        >
                          {isSoldOut ? 'Sold Out' : 'Book Now'}
                          {!isSoldOut && <ArrowUpRight className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Secondary Sleek Spotlight Cards */}
              {secondaryFeatured.length > 0 && (
                <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4">
                  {secondaryFeatured.map((ev) => {
                    const isSoldOut = ev.availableSeats === 0 || ev.status === 'Sold Out';
                    return (
                      <div
                        key={ev.id}
                        className="group flex-1 rounded-2xl bg-white/95 border border-stone-200/80 shadow-sm hover:border-teal-300/90 hover:shadow-md transition-all duration-200 p-3.5 sm:p-4 flex gap-3.5 items-stretch"
                      >
                        <div className="relative w-24 sm:w-28 shrink-0 overflow-hidden rounded-xl border border-stone-200/60">
                          <img
                            src={ev.image}
                            alt={ev.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
                        </div>

                        <div className="min-w-0 flex-1 flex flex-col justify-between gap-2.5">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                                  CATEGORY_STYLES[ev.category] || CATEGORY_STYLES.Other
                                }`}
                              >
                                {ev.category}
                              </span>
                            </div>
                            <h3 className="text-sm sm:text-[15px] font-semibold tracking-tight text-slate-900 line-clamp-1">
                              {ev.name}
                            </h3>
                            <div className="space-y-0.5 text-xs text-slate-500">
                              <p className="flex items-center gap-1.5 truncate">
                                <Calendar className="h-3 w-3 text-teal-600 shrink-0" />
                                <span className="truncate">{ev.date}</span>
                              </p>
                              <p className="flex items-center gap-1.5 truncate">
                                <MapPin className="h-3 w-3 text-indigo-500 shrink-0" />
                                <span className="truncate">{ev.venue}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                            <div>
                              <span className="text-base font-bold tracking-tight text-slate-900">
                                ${ev.price}
                              </span>
                              <span className="text-[11px] text-slate-400 ml-1">/ pass</span>
                            </div>
                            <button
                              type="button"
                              disabled={isSoldOut}
                              onClick={() => setSelectedEvent(ev)}
                              className="inline-flex items-center gap-1 gradient-primary text-white hover:opacity-95 disabled:bg-slate-200 disabled:bg-none disabled:text-slate-400 px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed shrink-0"
                            >
                              {isSoldOut ? 'Sold Out' : 'Book'}
                              {!isSoldOut && <ArrowUpRight className="h-3 w-3" />}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 4. Refined Category Pills & Filter Dock */}
        <section ref={resultsRef} className="space-y-4">
          <div className="bg-white/75 backdrop-blur-md border border-stone-200/80 rounded-2xl p-2 shadow-sm flex flex-wrap items-center gap-1.5 sm:gap-2">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'gradient-primary text-white shadow-sm'
                      : 'text-slate-600 hover:bg-stone-100/80 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Search & Filters Dock */}
          <div className="rounded-2xl bg-white/95 border border-stone-200/80 shadow-sm p-4 sm:p-6 space-y-4 sm:space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-teal-600 shrink-0" />
                <h2 className="text-sm font-semibold tracking-tight text-slate-900">
                  Filter &amp; Refine Events
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <span className="text-xs text-slate-500">
                  Showing <strong className="text-slate-900">{displayedEvents.length}</strong> of{' '}
                  {upcomingEvents.length} upcoming events
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-stone-50 border border-stone-200 hover:border-stone-300 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm transition-all cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Clear Filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFiltersOpen((prev) => !prev)}
                  aria-expanded={filtersOpen}
                  className="sm:hidden inline-flex items-center gap-1.5 bg-stone-100 hover:bg-stone-200/80 border border-stone-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer"
                >
                  {filtersOpen ? 'Hide Filters' : 'Filters'}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      filtersOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className={`${filtersOpen ? 'block' : 'hidden'} sm:block space-y-4 sm:space-y-5`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 sm:gap-4">
              {/* Event Name Search */}
              <div className="sm:col-span-2 lg:col-span-2 space-y-1.5 min-w-0">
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
                    className="w-full bg-white border border-stone-200 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/30 transition-colors"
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
              <div className="space-y-1.5 min-w-0">
                <label className="block text-xs font-medium text-slate-700">From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full min-w-0 bg-white border border-stone-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/30 transition-colors"
                />
              </div>

              <div className="space-y-1.5 min-w-0">
                <label className="block text-xs font-medium text-slate-700">To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full min-w-0 bg-white border border-stone-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/30 transition-colors"
                />
              </div>
            </div>

            {/* Price Range Slider */}
            <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full sm:flex-1 sm:max-w-md">
                <Ticket className="h-4 w-4 text-teal-600 shrink-0" />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">Max Ticket Price</span>
                    <span className="font-semibold text-slate-900">
                      ${effectiveMaxPrice} {effectiveMaxPrice >= maxPriceLimit ? '(Any)' : ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={maxPriceLimit}
                    step={5}
                    value={effectiveMaxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>$0</span>
                    <span>${maxPriceLimit}</span>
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
          </div>
        </section>

        {/* Events Grid / Loading Skeleton / Error / Empty State */}
        <section>
          {eventsLoading ? (
            <LoadingSkeleton count={6} />
          ) : eventsError ? (
            <div className="rounded-2xl bg-white/95 border border-rose-200/80 shadow-sm p-6 sm:p-12 text-center flex flex-col items-center justify-center space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 border border-rose-200">
                <AlertCircle className="h-6 w-6 text-rose-500" />
              </div>
              <div className="space-y-1 max-w-md">
                <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                  Unable to load upcoming events
                </h3>
                <p className="text-sm text-slate-500">{eventsError}</p>
              </div>
              <button
                type="button"
                onClick={fetchEvents}
                className="inline-flex items-center gap-2 gradient-primary text-white hover:opacity-95 px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-all active:scale-[0.98] cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                Retry
              </button>
            </div>
          ) : displayedEvents.length === 0 ? (
            <div className="rounded-2xl bg-white/95 border border-stone-200/80 shadow-sm p-6 sm:p-12 text-center flex flex-col items-center justify-center space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-stone-100 border border-stone-200">
                <SearchX className="h-6 w-6 text-slate-400" />
              </div>
              <div className="space-y-1 max-w-md">
                <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                  {upcomingEvents.length === 0
                    ? 'No upcoming events scheduled'
                    : 'No events match your filters'}
                </h3>
                <p className="text-sm text-slate-500">
                  {upcomingEvents.length === 0
                    ? 'Check back soon for newly announced concerts, conferences, and live experiences.'
                    : 'Try widening your date range, increasing the max price slider, or clearing active filters.'}
                </p>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-2 gradient-primary text-white hover:opacity-95 px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-all active:scale-[0.98] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedEvents.map((event) => (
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

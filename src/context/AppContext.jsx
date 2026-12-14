import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { INITIAL_BOOKINGS } from '../data/mockData';
import { showSwalToast } from '../utils/swal';
import {
  normalizeEventCode,
  isEventPast,
  isBookingOwner,
} from '../utils/bookingRules';

const AppContext = createContext(null);

const DEFAULT_USER = {
  id: 'usr-alex',
  name: 'Alex Rivera',
  email: 'alex@pulsestage.io',
  role: 'Event Explorer & Admin',
  initials: 'AR',
};

async function requestUpcomingEvents() {
  const response = await fetch('/api/events');
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Failed to load upcoming events.');
  }
  return Array.isArray(data.events) ? data.events : [];
}

async function requestMyBookings(token, status, isAdmin = false) {
  const params = new URLSearchParams();
  if (status && status !== 'All') {
    params.set('status', status);
  }
  const query = params.toString();
  const baseUrl = isAdmin ? '/api/bookings' : '/api/bookings/me';
  const url = query ? `${baseUrl}?${query}` : baseUrl;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Failed to load your bookings.');
    error.status = response.status;
    throw error;
  }
  return Array.isArray(data.bookings) ? data.bookings : [];
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(DEFAULT_USER);
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState(null);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState(null);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    showSwalToast(message, type);
  }, []);

  const fetchEvents = useCallback(async () => {
    setEventsLoading(true);
    setEventsError(null);
    try {
      const loadedEvents = await requestUpcomingEvents();
      setEvents(loadedEvents);
    } catch (error) {
      setEventsError(error?.message || 'Unable to load upcoming events.');
    } finally {
      setEventsLoading(false);
    }
  }, []);

  const searchEvents = useCallback(async (filters = {}, signal) => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.name) params.set('name', filters.name);
    if (filters.venue && filters.venue !== 'All Venues') params.set('venue', filters.venue);
    if (filters.category && filters.category !== 'All') params.set('category', filters.category);
    if (filters.fromDate) params.set('fromDate', filters.fromDate);
    if (filters.toDate) params.set('toDate', filters.toDate);
    if (filters.minPrice !== undefined && filters.minPrice !== '') {
      params.set('minPrice', String(filters.minPrice));
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      params.set('maxPrice', String(filters.maxPrice));
    }

    const query = params.toString();
    const url = query ? `/api/events/search?${query}` : '/api/events/search';
    const response = await fetch(url, { signal });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || 'Failed to search events.');
    }
    return Array.isArray(data.events) ? data.events : [];
  }, []);

  useEffect(() => {
    let cancelled = false;
    requestUpcomingEvents()
      .then((loadedEvents) => {
        if (!cancelled) {
          setEvents(loadedEvents);
          setEventsError(null);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setEventsError(error?.message || 'Unable to load upcoming events.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setEventsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const fetchMyBookings = useCallback(
    async (status, isAdminOverride) => {
      const token = localStorage.getItem('pulsestage_token');
      if (!token) {
        setBookingsError(null);
        return [];
      }

      const isAdmin =
        typeof isAdminOverride === 'boolean' ? isAdminOverride : user?.role === 'admin';

      setBookingsLoading(true);
      setBookingsError(null);
      try {
        const loadedBookings = await requestMyBookings(token, status, isAdmin);
        setBookings(loadedBookings);
        return loadedBookings;
      } catch (error) {
        if (error?.status === 401) {
          localStorage.removeItem('pulsestage_token');
          setUser(null);
          setBookings([]);
        }
        setBookingsError(error?.message || 'Unable to load your bookings.');
        return [];
      } finally {
        setBookingsLoading(false);
      }
    },
    [user?.role]
  );

  useEffect(() => {
    const token = localStorage.getItem('pulsestage_token');
    if (!token) return;

    let cancelled = false;
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) {
          localStorage.removeItem('pulsestage_token');
          if (!cancelled) {
            setUser(null);
            setBookings([]);
          }
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data?.user) {
          setUser(data.user);
          fetchMyBookings(undefined, data.user.role === 'admin');
        }
      })
      .catch(() => {
        // Keep current session state if backend is unreachable
      });

    return () => {
      cancelled = true;
    };
  }, [fetchMyBookings]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const demoLogin = useCallback(
    (email, loginAs = 'user') => {
      const displayName = email
        .split('@')[0]
        .replace(/[._-]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      const initials = displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      const role = loginAs === 'admin' ? 'admin' : 'user';
      setUser({
        id: `usr-${email.trim().toLowerCase()}`,
        name: displayName || (role === 'admin' ? 'PulseStage Admin' : 'Alex Rivera'),
        email,
        role,
        initials: initials || (role === 'admin' ? 'PA' : 'AR'),
      });
      showToast(
        role === 'admin'
          ? `Welcome back, ${displayName || 'Admin'} (Admin)!`
          : `Welcome back, ${displayName || 'Alex'}!`,
        'success'
      );
    },
    [showToast]
  );

  const login = useCallback(
    async (email, password, loginAs = 'user') => {
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, loginAs }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          const message = data.message || 'Invalid email or password.';
          showToast(message, 'error');
          return { ok: false, message, errors: data.errors || {} };
        }

        if (loginAs === 'admin' && data.user?.role !== 'admin') {
          const message = 'Access denied. Admin privileges are required.';
          showToast(message, 'error');
          return {
            ok: false,
            message,
            errors: { email: 'This account does not have admin privileges.' },
          };
        }

        if (data.token) {
          localStorage.setItem('pulsestage_token', data.token);
        }

        setUser(data.user);
        fetchMyBookings(undefined, data.user?.role === 'admin');
        showToast(`Welcome back, ${data.user?.name || 'User'}!`, 'success');
        return { ok: true, user: data.user };
      } catch {
        const message = 'Unable to reach the server. Please try again.';
        showToast(message, 'error');
        return { ok: false, message, errors: {} };
      }
    },
    [fetchMyBookings, showToast]
  );

  const register = useCallback(
    async (name, email, password) => {
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          const message = data.message || 'Registration failed. Please try again.';
          showToast(message, 'error');
          return { ok: false, message, errors: data.errors || {} };
        }

        if (data.token) {
          localStorage.setItem('pulsestage_token', data.token);
        }

        setUser(data.user);
        fetchMyBookings(undefined, data.user?.role === 'admin');
        showToast(`Account created! Welcome to PulseStage, ${data.user.name}.`, 'success');
        return { ok: true, user: data.user };
      } catch {
        const message = 'Unable to reach the server. Please try again.';
        showToast(message, 'error');
        return { ok: false, message, errors: {} };
      }
    },
    [fetchMyBookings, showToast]
  );

  const logout = useCallback(async () => {
    const token = localStorage.getItem('pulsestage_token');
    localStorage.removeItem('pulsestage_token');
    setUser(null);
    setBookings([]);
    setBookingsError(null);

    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } catch {
        // Local session is already cleared; ignore network errors on logout.
      }
    }

    showToast('You have been signed out.', 'info');
  }, [showToast]);

  const bookEvent = useCallback(
    async (eventId, ticketCount, guestDetails = {}) => {
      const target = events.find((e) => e.id === eventId);
      if (!target) {
        showToast('Event not found.', 'error');
        return false;
      }

      if (isEventPast(target)) {
        showToast('This event has already passed and cannot be booked.', 'error');
        return false;
      }

      const parsedTickets = Number(ticketCount);
      if (!Number.isInteger(parsedTickets) || parsedTickets < 1) {
        showToast('Number of tickets must be a whole number of at least 1.', 'error');
        return false;
      }

      if (parsedTickets > target.availableSeats) {
        showToast(
          target.availableSeats === 0
            ? 'This event is sold out.'
            : `Only ${target.availableSeats} seat(s) available for this booking.`,
          'error'
        );
        return false;
      }

      const token = localStorage.getItem('pulsestage_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      try {
        const response = await fetch(`/api/events/${encodeURIComponent(eventId)}/book`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            tickets: parsedTickets,
            ...(guestDetails.customerName ? { customerName: guestDetails.customerName } : {}),
            ...(guestDetails.customerEmail ? { customerEmail: guestDetails.customerEmail } : {}),
          }),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          showToast(data.message || 'Failed to book tickets.', 'error');
          return false;
        }

        if (data.event) {
          setEvents((prev) =>
            prev.map((ev) => (ev.id === eventId ? data.event : ev))
          );
        }

        if (data.booking) {
          setBookings((prev) => [data.booking, ...prev]);
        }

        showToast(
          data.message ||
            `Booked ${parsedTickets} ticket${parsedTickets > 1 ? 's' : ''} for ${target.name}!`,
          'success'
        );
        return true;
      } catch {
        showToast('Unable to reach the server. Please try again.', 'error');
        return false;
      }
    },
    [events, showToast]
  );

  const cancelBooking = useCallback(
    async (bookingId) => {
      if (!user) {
        showToast('Please sign in to cancel a booking.', 'error');
        return false;
      }

      const booking = bookings.find(
        (b) => b.id === bookingId || b.bookingId === bookingId
      );
      if (!booking) {
        showToast('Booking not found.', 'error');
        return false;
      }

      if (booking.status === 'Cancelled') {
        showToast('This booking has already been cancelled.', 'error');
        return false;
      }

      if (!isBookingOwner(booking, user)) {
        showToast('Only the user who made this booking can cancel it.', 'error');
        return false;
      }

      const linkedEvent = events.find((ev) => ev.id === booking.eventId);
      if (isEventPast(linkedEvent || booking)) {
        showToast('Bookings can only be cancelled before the event starts.', 'error');
        return false;
      }

      const token = localStorage.getItem('pulsestage_token');
      if (token) {
        try {
          const targetId = booking.bookingId || booking.id;
          const response = await fetch(
            `/api/bookings/${encodeURIComponent(targetId)}/cancel`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          const data = await response.json().catch(() => ({}));

          if (!response.ok) {
            showToast(data.message || 'Failed to cancel booking.', 'error');
            return false;
          }

          if (data.booking) {
            setBookings((prev) =>
              prev.map((b) =>
                b.id === booking.id || b.bookingId === booking.bookingId
                  ? data.booking
                  : b
              )
            );
          }

          if (data.event) {
            setEvents((prev) =>
              prev.map((ev) => (ev.id === data.event.id ? data.event : ev))
            );
          }

          showToast(
            data.message || `Booking ${booking.id} has been cancelled.`,
            'info'
          );
          return true;
        } catch {
          showToast('Unable to reach the server. Please try again.', 'error');
          return false;
        }
      }

      setBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, status: 'Cancelled' } : b))
      );

      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id !== booking.eventId) return ev;
          const restored = ev.availableSeats + booking.tickets;
          return {
            ...ev,
            availableSeats: restored,
            status: ev.status === 'Sold Out' && restored > 0 ? 'Upcoming' : ev.status,
          };
        })
      );

      showToast(`Booking ${booking.id} has been cancelled.`, 'info');
      return true;
    },
    [bookings, events, user, showToast]
  );

  const addEvent = useCallback(
    async (eventData) => {
      const normalizedCode = normalizeEventCode(eventData.code);
      if (!normalizedCode) {
        showToast('Event code is required.', 'error');
        return null;
      }

      const codeExists = events.some(
        (ev) => normalizeEventCode(ev.code) === normalizedCode
      );
      if (codeExists) {
        showToast(
          `Event code "${normalizedCode}" already exists. Please use a unique code.`,
          'error'
        );
        return null;
      }

      const seats = Number(eventData.totalSeats) || 100;
      const payload = {
        ...eventData,
        code: normalizedCode,
        price: Number(eventData.price) || 0,
        totalSeats: seats,
        availableSeats: seats,
        status: seats === 0 ? 'Sold Out' : eventData.status || 'Upcoming',
        featured: Boolean(eventData.featured),
        organizer: eventData.organizer || user?.name || 'PulseStage',
      };

      const token = localStorage.getItem('pulsestage_token');
      if (token) {
        try {
          const response = await fetch('/api/events', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          });
          const data = await response.json();
          if (!response.ok) {
            showToast(data?.message || 'Failed to create event.', 'error');
            return null;
          }
          const created = data.event || data;
          setEvents((prev) => [created, ...prev]);
          showToast(`Event "${created.name}" created successfully!`, 'success');
          return created;
        } catch {
          // Fallback to local state if backend is unreachable
        }
      }

      const newEvent = {
        ...payload,
        id: `evt-${Date.now()}`,
      };
      setEvents((prev) => [newEvent, ...prev]);
      showToast(`Event "${newEvent.name}" created successfully!`, 'success');
      return newEvent;
    },
    [events, user, showToast]
  );

  const updateEvent = useCallback(
    async (eventId, updatedData) => {
      const hasCodeUpdate = updatedData.code !== undefined;
      const normalizedCode = hasCodeUpdate
        ? normalizeEventCode(updatedData.code)
        : undefined;

      if (hasCodeUpdate && !normalizedCode) {
        const message = 'Event code is required.';
        showToast(message, 'error');
        return { ok: false, message, errors: { code: message } };
      }

      if (hasCodeUpdate) {
        const duplicate = events.some(
          (ev) => ev.id !== eventId && normalizeEventCode(ev.code) === normalizedCode
        );
        if (duplicate) {
          const message = `Event code "${normalizedCode}" already exists. Please use a unique code.`;
          showToast(message, 'error');
          return { ok: false, message, errors: { code: message } };
        }
      }

      const token = localStorage.getItem('pulsestage_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      try {
        const response = await fetch(`/api/events/${encodeURIComponent(eventId)}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            ...updatedData,
            ...(normalizedCode !== undefined ? { code: normalizedCode } : {}),
          }),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          const message = data.message || 'Failed to update event.';
          showToast(message, 'error');
          return { ok: false, message, errors: data.errors || {} };
        }

        const savedEvent = data.event;
        if (savedEvent) {
          setEvents((prev) =>
            prev.map((ev) => (ev.id === eventId ? savedEvent : ev))
          );
        }

        showToast(data.message || 'Event updated successfully!', 'success');
        return { ok: true, event: savedEvent };
      } catch {
        const message = 'Unable to reach the server. Please try again.';
        showToast(message, 'error');
        return { ok: false, message, errors: {} };
      }
    },
    [events, showToast]
  );

  const deleteEvent = useCallback(
    async (eventId) => {
      const target = events.find((e) => e.id === eventId);
      const token = localStorage.getItem('pulsestage_token');
      const headers = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      try {
        const response = await fetch(`/api/events/${encodeURIComponent(eventId)}`, {
          method: 'DELETE',
          headers,
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          showToast(data.message || 'Failed to delete event.', 'error');
          return false;
        }

        setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
        showToast(data.message || `Deleted "${target?.name || 'Event'}".`, 'info');
        return true;
      } catch {
        showToast('Unable to reach the server. Please try again.', 'error');
        return false;
      }
    },
    [events, showToast]
  );

  const addSeats = useCallback(
    async (eventId, additionalSeats) => {
      const count = Number(additionalSeats);
      if (!Number.isInteger(count) || count < 1) {
        const message = 'Seats to add must be a whole number of at least 1.';
        showToast(message, 'error');
        return { ok: false, message, errors: { seats: message } };
      }

      const token = localStorage.getItem('pulsestage_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      try {
        const response = await fetch(
          `/api/events/${encodeURIComponent(eventId)}/add-seats`,
          {
            method: 'POST',
            headers,
            body: JSON.stringify({ seats: count }),
          }
        );

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          const message = data.message || 'Failed to add seats.';
          showToast(message, 'error');
          return { ok: false, message, errors: data.errors || {} };
        }

        const savedEvent = data.event;
        if (savedEvent) {
          setEvents((prev) =>
            prev.map((ev) => (ev.id === eventId ? savedEvent : ev))
          );
        }

        showToast(
          data.message || `Added ${count} seat${count > 1 ? 's' : ''} successfully!`,
          'success'
        );
        return { ok: true, event: savedEvent };
      } catch {
        const message = 'Unable to reach the server. Please try again.';
        showToast(message, 'error');
        return { ok: false, message, errors: {} };
      }
    },
    [showToast]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        events,
        eventsLoading,
        eventsError,
        fetchEvents,
        searchEvents,
        bookings,
        bookingsLoading,
        bookingsError,
        fetchMyBookings,
        toasts,
        showToast,
        dismissToast,
        login,
        demoLogin,
        register,
        logout,
        bookEvent,
        cancelBooking,
        addEvent,
        updateEvent,
        deleteEvent,
        addSeats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

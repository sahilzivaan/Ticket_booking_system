import React, { createContext, useContext, useState, useCallback } from 'react';
import { INITIAL_EVENTS, INITIAL_BOOKINGS } from '../data/mockData';
import { showSwalToast } from '../utils/swal';

const AppContext = createContext(null);

const DEFAULT_USER = {
  name: 'Alex Rivera',
  email: 'alex@pulsestage.io',
  role: 'Event Explorer & Admin',
  initials: 'AR',
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(DEFAULT_USER);
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    showSwalToast(message, type);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const login = useCallback(
    (email) => {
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
      setUser({
        name: displayName || 'Alex Rivera',
        email,
        role: 'Event Explorer & Admin',
        initials: initials || 'AR',
      });
      showToast(`Welcome back, ${displayName || 'Alex'}!`, 'success');
    },
    [showToast]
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
        showToast(`Account created! Welcome to PulseStage, ${data.user.name}.`, 'success');
        return { ok: true, user: data.user };
      } catch {
        const message = 'Unable to reach the server. Please try again.';
        showToast(message, 'error');
        return { ok: false, message, errors: {} };
      }
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    showToast('You have been signed out.', 'info');
  }, [showToast]);

  const bookEvent = useCallback(
    (eventId, ticketCount) => {
      const target = events.find((e) => e.id === eventId);
      if (!target) return false;
      if (ticketCount <= 0 || ticketCount > target.availableSeats) {
        showToast('Not enough seats available for this booking.', 'error');
        return false;
      }

      const newRemaining = target.availableSeats - ticketCount;
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === eventId
            ? {
                ...ev,
                availableSeats: newRemaining,
                status: newRemaining === 0 ? 'Sold Out' : ev.status,
              }
            : ev
        )
      );

      const newBooking = {
        id: `BK-${Math.floor(10000 + Math.random() * 90000)}`,
        eventId: target.id,
        eventName: target.name,
        eventCode: target.code,
        category: target.category,
        eventDate: target.date,
        eventTime: target.time,
        venue: target.venue,
        image: target.image,
        tickets: ticketCount,
        pricePerTicket: target.price,
        totalAmount: target.price * ticketCount,
        bookingDate: new Date().toISOString().split('T')[0],
        status: 'Confirmed',
        customerName: user?.name || 'Guest User',
        customerEmail: user?.email || 'guest@pulsestage.io',
      };

      setBookings((prev) => [newBooking, ...prev]);
      showToast(
        `Booked ${ticketCount} ticket${ticketCount > 1 ? 's' : ''} for ${target.name}!`,
        'success'
      );
      return true;
    },
    [events, user, showToast]
  );

  const cancelBooking = useCallback(
    (bookingId) => {
      const booking = bookings.find((b) => b.id === bookingId);
      if (!booking || booking.status === 'Cancelled') return;

      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b))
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

      showToast(`Booking ${bookingId} has been cancelled.`, 'info');
    },
    [bookings, showToast]
  );

  const addEvent = useCallback(
    (eventData) => {
      const seats = Number(eventData.totalSeats) || 100;
      const newEvent = {
        ...eventData,
        id: `evt-${Date.now()}`,
        price: Number(eventData.price) || 0,
        totalSeats: seats,
        availableSeats: seats,
        status: seats === 0 ? 'Sold Out' : eventData.status || 'Upcoming',
        featured: Boolean(eventData.featured),
        organizer: eventData.organizer || user?.name || 'PulseStage',
      };
      setEvents((prev) => [newEvent, ...prev]);
      showToast(`Event "${newEvent.name}" created successfully!`, 'success');
      return newEvent;
    },
    [user, showToast]
  );

  const updateEvent = useCallback(
    (eventId, updatedData) => {
      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id !== eventId) return ev;
          const totalSeats = Number(updatedData.totalSeats ?? ev.totalSeats);
          const availableSeats = Math.min(
            Number(updatedData.availableSeats ?? ev.availableSeats),
            totalSeats
          );
          return {
            ...ev,
            ...updatedData,
            price: Number(updatedData.price ?? ev.price),
            totalSeats,
            availableSeats,
            status:
              availableSeats === 0
                ? 'Sold Out'
                : updatedData.status === 'Sold Out'
                ? 'Upcoming'
                : updatedData.status || ev.status,
          };
        })
      );
      showToast('Event updated successfully!', 'success');
    },
    [showToast]
  );

  const deleteEvent = useCallback(
    (eventId) => {
      const target = events.find((e) => e.id === eventId);
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      showToast(`Deleted "${target?.name || 'Event'}".`, 'info');
    },
    [events, showToast]
  );

  const addSeats = useCallback(
    (eventId, additionalSeats) => {
      const count = Number(additionalSeats);
      if (!count || count <= 0) return;
      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id !== eventId) return ev;
          const newAvail = ev.availableSeats + count;
          return {
            ...ev,
            totalSeats: ev.totalSeats + count,
            availableSeats: newAvail,
            status: ev.status === 'Sold Out' && newAvail > 0 ? 'Upcoming' : ev.status,
          };
        })
      );
      showToast(`Added ${count} seats successfully!`, 'success');
    },
    [showToast]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        events,
        bookings,
        toasts,
        showToast,
        dismissToast,
        login,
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

import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import SearchableSelect from './SearchableSelect';
import { CATEGORIES } from '../data/mockData';
import { normalizeEventCode } from '../utils/bookingRules';

export const EVENT_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');
export const EVENT_STATUSES = ['Trending', 'Upcoming', 'Sold Out'];

export const PRESET_COVERS = [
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

export const EMPTY_EVENT_FORM = {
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

const INPUT_CLASS =
  'w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-colors';

/**
 * Validates admin event form data and returns a field-keyed errors object.
 */
export function validateEventForm(formData, events, editingId = null) {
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
  if (
    formData.price === '' ||
    Number(formData.price) < 0 ||
    Number.isNaN(Number(formData.price))
  ) {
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
  return errors;
}

/**
 * Shared form fields for creating and editing an event in the Admin Console.
 */
export default function AdminEventFormFields({
  formData,
  setFormData,
  formErrors,
  isEdit = false,
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Event Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Neon Horizon Festival"
            className={INPUT_CLASS}
          />
          {formErrors.name && (
            <p className="mt-1 break-words text-xs text-rose-600">{formErrors.name}</p>
          )}
        </div>

        <div className="min-w-0">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Event Code
          </label>
          <input
            type="text"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            placeholder="e.g. EVT-MSC-101"
            className={INPUT_CLASS}
          />
          {formErrors.code && (
            <p className="mt-1 break-words text-xs text-rose-600">{formErrors.code}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0">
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
          <div className="min-w-0">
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
          <div className="min-w-0">
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
              Venue
            </label>
            <input
              type="text"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              placeholder="e.g. Moscone Center, SF"
              className={INPUT_CLASS}
            />
            {formErrors.venue && (
              <p className="mt-1 break-words text-xs text-rose-600">{formErrors.venue}</p>
            )}
          </div>
        )}
      </div>

      {isEdit && (
        <div className="min-w-0">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Venue
          </label>
          <input
            type="text"
            value={formData.venue}
            onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
            placeholder="e.g. Moscone Center, SF"
            className={INPUT_CLASS}
          />
          {formErrors.venue && (
            <p className="mt-1 break-words text-xs text-rose-600">{formErrors.venue}</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Date
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className={INPUT_CLASS}
          />
          {formErrors.date && (
            <p className="mt-1 break-words text-xs text-rose-600">{formErrors.date}</p>
          )}
        </div>

        <div className="min-w-0">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
            Time
          </label>
          <input
            type="text"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            placeholder="07:00 PM"
            className={INPUT_CLASS}
          />
          {formErrors.time && (
            <p className="mt-1 break-words text-xs text-rose-600">{formErrors.time}</p>
          )}
        </div>

        <div className="min-w-0">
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
            className={INPUT_CLASS}
          />
          {formErrors.price && (
            <p className="mt-1 break-words text-xs text-rose-600">{formErrors.price}</p>
          )}
        </div>

        <div className="min-w-0">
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
            className={INPUT_CLASS}
          />
          {formErrors.totalSeats && (
            <p className="mt-1 break-words text-xs text-rose-600">{formErrors.totalSeats}</p>
          )}
        </div>
      </div>

      <div className="min-w-0">
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600">
          Event Image URL
        </label>
        <input
          type="url"
          value={formData.image}
          onChange={(e) => setFormData({ ...formData, image: e.target.value })}
          placeholder="https://images.unsplash.com/..."
          className={INPUT_CLASS}
        />
        {formErrors.image && (
          <p className="mt-1 break-words text-xs text-rose-600">{formErrors.image}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <ImageIcon className="h-3.5 w-3.5 shrink-0" />
            Presets:
          </span>
          {PRESET_COVERS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setFormData({ ...formData, image: preset.url })}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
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

      <div className="min-w-0">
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
          className={INPUT_CLASS}
        />
        {formErrors.description && (
          <p className="mt-1 break-words text-xs text-rose-600">{formErrors.description}</p>
        )}
      </div>
    </div>
  );
}

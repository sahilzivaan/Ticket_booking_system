import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Music',
        'Technology',
        'Business',
        'Sports',
        'Entertainment',
        'Workshops',
        'Other',
      ],
      default: 'Other',
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    time: {
      type: String,
      required: true,
      trim: true,
    },
    venue: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Trending', 'Limited', 'Sold Out'],
      default: 'Upcoming',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    organizer: {
      type: String,
      trim: true,
      default: 'PulseStage Productions',
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ category: 1, status: 1 });

export const Event = mongoose.models.Event || mongoose.model('Event', eventSchema);

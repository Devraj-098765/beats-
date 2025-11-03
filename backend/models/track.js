import mongoose from "mongoose";

const trackSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  genre: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  bpm: {
    type: Number,
    default: null
  },
  key: {
    type: String,
    default: null,
    trim: true
  },
  audioFile: {
    type: String, // URL or path to audio file
    required: true
  },
  imageUrl: {
    type: String, // URL to track cover image
    default: null
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true // Sellers can deactivate tracks
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
trackSchema.index({ sellerId: 1, createdAt: -1 });
trackSchema.index({ genre: 1, isActive: 1 });
trackSchema.index({ isActive: 1, createdAt: -1 });

const Track = mongoose.model("Track", trackSchema);

export default Track;


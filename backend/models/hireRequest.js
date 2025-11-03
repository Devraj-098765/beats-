import mongoose from "mongoose";

const hireRequestSchema = new mongoose.Schema({
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  projectDetails: {
    type: String,
    trim: true,
    default: ''
  },
  budget: {
    type: Number,
    default: null
  },
  deadline: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined', 'completed', 'cancelled'],
    default: 'pending'
  },
  responseMessage: {
    type: String,
    trim: true,
    default: ''
  },
  respondedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for better query performance
hireRequestSchema.index({ sellerId: 1, status: 1, createdAt: -1 });
hireRequestSchema.index({ buyerId: 1, status: 1, createdAt: -1 });

const HireRequest = mongoose.model("HireRequest", hireRequestSchema);

export default HireRequest;


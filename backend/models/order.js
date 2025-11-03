import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    id: String,
    type: String, // 'track', 'soundkit', etc.
    title: String,
    by: String,
    price: Number,
    priceNum: Number,
    img: String,
    genre: String,
    trackId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Track',
      default: null
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  }],
  subtotal: {
    type: Number,
    required: true
  },
  tax: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: {
      type: String,
      enum: ['card', 'paypal', 'other']
    },
    last4: String,
    cardName: String
  },
  billing: {
    name: String,
    email: String,
    address: String,
    city: String,
    state: String,
    zip: String,
    country: String
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled', 'refunded'],
    default: 'completed'
  }
}, {
  timestamps: true
});

// Index for faster queries
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ 'items.sellerId': 1, createdAt: -1 });

const Order = mongoose.model("Order", orderSchema);

export default Order;


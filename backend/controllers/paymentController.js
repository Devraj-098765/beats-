import User from "../models/user.js";
import Order from "../models/order.js";
import Track from "../models/track.js";

// Process payment
export const processPayment = async (req, res) => {
  try {
    const { items, total, paymentMethod, billing } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).send({ error: "No items in cart" });
    }

    if (!total || total <= 0) {
      return res.status(400).send({ error: "Invalid total amount" });
    }

    if (!paymentMethod || !paymentMethod.cardNumber || !paymentMethod.cardName) {
      return res.status(400).send({ error: "Payment method details required" });
    }

    // In a real app, you would:
    // 1. Validate card with payment gateway (Stripe, PayPal, etc.)
    // 2. Process payment
    // 3. Create order record
    // 4. Send confirmation email

    // For now, we'll simulate a successful payment
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).send({ error: "User not found" });
    }

    // Calculate tax
    const tax = total * 0.1;
    const finalTotal = total + tax;

    // Create order ID
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Enrich items with trackId and sellerId for tracks
    const enrichedItems = await Promise.all(
      items.map(async (item) => {
        if (item.type === 'track') {
          // Try to find the track in database by title
          const track = await Track.findOne({ 
            title: item.title, 
            isActive: true 
          });
          if (track) {
            return {
              ...item,
              trackId: track._id,
              sellerId: track.sellerId
            };
          }
        }
        return item;
      })
    );

    // Save order to database
    const order = await Order.create({
      orderId: orderId,
      userId: user._id,
      items: enrichedItems,
      subtotal: total,
      tax: tax,
      total: finalTotal,
      paymentMethod: {
        type: 'card',
        last4: paymentMethod.cardNumber.slice(-4),
        cardName: paymentMethod.cardName
      },
      billing: billing,
      status: 'completed'
    });

    // TODO: Send confirmation email
    // await sendOrderConfirmationEmail(user.email, order);

    res.status(200).send({
      message: "Payment processed successfully",
      order: {
        orderId: order.orderId,
        total: finalTotal,
        status: order.status
      }
    });
  } catch (error) {
    console.error('Payment processing error:', error);
    res.status(500).send({ error: error.message });
  }
};

// Get payment methods (saved cards)
export const getPaymentMethods = async (req, res) => {
  try {
    // TODO: Get saved payment methods from database
    res.status(200).send({
      paymentMethods: []
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Get order history
export const getOrders = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get user orders from database, sorted by most recent first
    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .select('-paymentMethod.cardName -billing'); // Exclude sensitive data
    
    // Format orders for frontend
    const formattedOrders = orders.map(order => ({
      id: order.orderId,
      orderId: order.orderId,
      date: order.createdAt.toISOString().split('T')[0],
      status: order.status,
      items: order.items.map(item => ({
        name: item.title || item.name || 'Item',
        title: item.title,
        by: item.by,
        price: item.price || item.priceNum || 0,
        type: item.type
      })),
      subtotal: order.subtotal,
      tax: order.tax,
      total: order.total
    }));

    res.status(200).send({
      orders: formattedOrders
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).send({ error: error.message });
  }
};


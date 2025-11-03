import Order from "../models/order.js";
import Track from "../models/track.js";
import User from "../models/user.js";

// Get all sales for the logged-in seller grouped by track
export const getMySales = async (req, res) => {
  try {
    const sellerId = req.seller._id;

    // Get all tracks for this seller
    const tracks = await Track.find({ sellerId })
      .sort({ createdAt: -1 });

    // Find all orders that contain items sold by this seller
    const allOrders = await Order.find({ status: 'completed' })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    // Group sales by track
    const trackSalesMap = new Map();

    // Initialize map with all tracks
    tracks.forEach(track => {
      trackSalesMap.set(track._id.toString(), {
        track: {
          _id: track._id,
          title: track.title,
          genre: track.genre,
          price: track.price,
          imageUrl: track.imageUrl,
          bpm: track.bpm,
          key: track.key
        },
        sales: [],
        totalEarnings: 0,
        saleCount: 0
      });
    });

    // Process each order and group by track
    for (const order of allOrders) {
      const sellerItems = order.items.filter(item => 
        item.sellerId && item.sellerId.toString() === sellerId.toString() && item.trackId
      );

      for (const item of sellerItems) {
        const trackId = item.trackId.toString();
        
        if (trackSalesMap.has(trackId)) {
          const trackData = trackSalesMap.get(trackId);
          
          trackData.sales.push({
            orderId: order.orderId,
            buyer: {
              name: order.userId?.name || 'Unknown',
              email: order.userId?.email || 'N/A'
            },
            price: item.price || item.priceNum || 0,
            purchaseDate: order.createdAt,
            orderDate: order.createdAt
          });
          
          trackData.totalEarnings += (item.price || item.priceNum || 0);
          trackData.saleCount += 1;
        } else {
          // Track might have been deleted but still has sales
          // Fetch track details
          const track = await Track.findById(item.trackId);
          if (track) {
            trackSalesMap.set(trackId, {
              track: {
                _id: track._id,
                title: track.title,
                genre: track.genre,
                price: track.price,
                imageUrl: track.imageUrl,
                bpm: track.bpm,
                key: track.key
              },
              sales: [{
                orderId: order.orderId,
                buyer: {
                  name: order.userId?.name || 'Unknown',
                  email: order.userId?.email || 'N/A'
                },
                price: item.price || item.priceNum || 0,
                purchaseDate: order.createdAt,
                orderDate: order.createdAt
              }],
              totalEarnings: item.price || item.priceNum || 0,
              saleCount: 1
            });
          }
        }
      }
    }

    // Convert map to array and sort by total earnings (descending)
    const trackSales = Array.from(trackSalesMap.values())
      .filter(trackSale => trackSale.saleCount > 0) // Only show tracks with sales
      .sort((a, b) => b.totalEarnings - a.totalEarnings);

    // Calculate total statistics
    const totalEarnings = trackSales.reduce((sum, ts) => sum + ts.totalEarnings, 0);
    const totalSales = trackSales.reduce((sum, ts) => sum + ts.saleCount, 0);

    res.status(200).send({
      trackSales,
      stats: {
        totalSales,
        totalEarnings,
        averageOrderValue: totalSales > 0 ? totalEarnings / totalSales : 0,
        tracksSold: trackSales.length
      }
    });
  } catch (error) {
    console.error('Error fetching seller sales:', error);
    res.status(500).send({ error: error.message });
  }
};

// Get sales stats
export const getSalesStats = async (req, res) => {
  try {
    const sellerId = req.seller._id;
    const { period = 'all' } = req.query; // 'all', 'week', 'month', 'year'

    let startDate = null;
    if (period !== 'all') {
      const now = new Date();
      if (period === 'week') {
        startDate = new Date(now.setDate(now.getDate() - 7));
      } else if (period === 'month') {
        startDate = new Date(now.setMonth(now.getMonth() - 1));
      } else if (period === 'year') {
        startDate = new Date(now.setFullYear(now.getFullYear() - 1));
      }
    }

    const query = { status: 'completed' };
    if (startDate) {
      query.createdAt = { $gte: startDate };
    }

    const allOrders = await Order.find(query)
      .sort({ createdAt: -1 });

    let totalEarnings = 0;
    let salesCount = 0;
    const salesByTrack = {};

    for (const order of allOrders) {
      const sellerItems = order.items.filter(item => 
        item.sellerId && item.sellerId.toString() === sellerId.toString()
      );

      if (sellerItems.length > 0) {
        salesCount++;
        const orderTotal = sellerItems.reduce((sum, item) => sum + (item.price || item.priceNum || 0), 0);
        totalEarnings += orderTotal;

        sellerItems.forEach(item => {
          const trackId = item.trackId?.toString() || item.id;
          if (!salesByTrack[trackId]) {
            salesByTrack[trackId] = {
              trackId,
              title: item.title,
              salesCount: 0,
              earnings: 0
            };
          }
          salesByTrack[trackId].salesCount++;
          salesByTrack[trackId].earnings += (item.price || item.priceNum || 0);
        });
      }
    }

    const topTracks = Object.values(salesByTrack)
      .sort((a, b) => b.earnings - a.earnings)
      .slice(0, 5);

    res.status(200).send({
      period,
      totalEarnings,
      salesCount,
      averageOrderValue: salesCount > 0 ? totalEarnings / salesCount : 0,
      topTracks
    });
  } catch (error) {
    console.error('Error fetching sales stats:', error);
    res.status(500).send({ error: error.message });
  }
};


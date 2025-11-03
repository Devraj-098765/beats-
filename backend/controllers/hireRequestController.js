import HireRequest from "../models/hireRequest.js";
import User from "../models/user.js";

// Create a new hire request (buyer sends request to seller)
export const createHireRequest = async (req, res) => {
  try {
    const { sellerId, message, projectDetails, budget, deadline } = req.body;

    if (!sellerId || !message) {
      return res.status(400).send({ error: "Seller ID and message are required" });
    }

    // Check if seller exists and is actually a seller
    const seller = await User.findOne({ _id: sellerId, isSeller: true });
    if (!seller) {
      return res.status(404).send({ error: "Seller not found" });
    }

    // Check if buyer already has a pending request with this seller
    const existingRequest = await HireRequest.findOne({
      buyerId: req.user._id,
      sellerId,
      status: 'pending'
    });

    if (existingRequest) {
      return res.status(400).send({ error: "You already have a pending request with this seller" });
    }

    const hireRequest = await HireRequest.create({
      buyerId: req.user._id,
      sellerId,
      message,
      projectDetails: projectDetails || '',
      budget: budget || null,
      deadline: deadline ? new Date(deadline) : null,
      status: 'pending'
    });

    // Populate buyer info
    await hireRequest.populate('buyerId', 'name email');

    res.status(201).send({
      message: "Hire request sent successfully",
      hireRequest
    });
  } catch (error) {
    console.error('Error creating hire request:', error);
    res.status(500).send({ error: error.message });
  }
};

// Get all hire requests for a seller
export const getMyHireRequests = async (req, res) => {
  try {
    const sellerId = req.seller._id;
    const { status } = req.query; // Optional filter by status

    const query = { sellerId };
    if (status) {
      query.status = status;
    }

    const hireRequests = await HireRequest.find(query)
      .populate('buyerId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).send({
      hireRequests,
      count: hireRequests.length
    });
  } catch (error) {
    console.error('Error fetching hire requests:', error);
    res.status(500).send({ error: error.message });
  }
};

// Accept a hire request
export const acceptHireRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { responseMessage } = req.body;

    const hireRequest = await HireRequest.findOne({
      _id: requestId,
      sellerId: req.seller._id,
      status: 'pending'
    });

    if (!hireRequest) {
      return res.status(404).send({ error: "Hire request not found or already processed" });
    }

    hireRequest.status = 'accepted';
    hireRequest.responseMessage = responseMessage || '';
    hireRequest.respondedAt = new Date();
    await hireRequest.save();

    await hireRequest.populate('buyerId', 'name email');

    res.status(200).send({
      message: "Hire request accepted",
      hireRequest
    });
  } catch (error) {
    console.error('Error accepting hire request:', error);
    res.status(500).send({ error: error.message });
  }
};

// Decline a hire request
export const declineHireRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { responseMessage } = req.body;

    const hireRequest = await HireRequest.findOne({
      _id: requestId,
      sellerId: req.seller._id,
      status: 'pending'
    });

    if (!hireRequest) {
      return res.status(404).send({ error: "Hire request not found or already processed" });
    }

    hireRequest.status = 'declined';
    hireRequest.responseMessage = responseMessage || '';
    hireRequest.respondedAt = new Date();
    await hireRequest.save();

    await hireRequest.populate('buyerId', 'name email');

    res.status(200).send({
      message: "Hire request declined",
      hireRequest
    });
  } catch (error) {
    console.error('Error declining hire request:', error);
    res.status(500).send({ error: error.message });
  }
};

// Get hire request by ID (for seller to view details)
export const getHireRequestById = async (req, res) => {
  try {
    const { requestId } = req.params;

    const hireRequest = await HireRequest.findOne({
      _id: requestId,
      sellerId: req.seller._id
    })
      .populate('buyerId', 'name email');

    if (!hireRequest) {
      return res.status(404).send({ error: "Hire request not found" });
    }

    res.status(200).send({ hireRequest });
  } catch (error) {
    console.error('Error fetching hire request:', error);
    res.status(500).send({ error: error.message });
  }
};


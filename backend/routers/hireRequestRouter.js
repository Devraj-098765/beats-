import express from "express";
import { createHireRequest, getMyHireRequests, acceptHireRequest, declineHireRequest, getHireRequestById } from "../controllers/hireRequestController.js";
import checkSeller from "../middlewares/checkSeller.js";
import checkAuth from "../middlewares/checkAuth.js";

const router = express.Router();

// Create hire request (buyer to seller) - requires regular auth
router.post("/", checkAuth, createHireRequest);

// Seller routes - require seller auth
router.get("/seller", checkSeller, getMyHireRequests);
router.get("/seller/:requestId", checkSeller, getHireRequestById);
router.post("/seller/:requestId/accept", checkSeller, acceptHireRequest);
router.post("/seller/:requestId/decline", checkSeller, declineHireRequest);

export default router;


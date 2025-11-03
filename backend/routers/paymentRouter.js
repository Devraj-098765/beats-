import express from "express";
import { processPayment, getPaymentMethods, getOrders } from "../controllers/paymentController.js";
import checkAuth from "../middlewares/checkAuth.js";

const router = express.Router();

// All payment routes require authentication
router.post("/process", checkAuth, processPayment);
router.get("/methods", checkAuth, getPaymentMethods);
router.get("/orders", checkAuth, getOrders);

export default router;


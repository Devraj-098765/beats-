import express from "express";
import { getMySales, getSalesStats } from "../controllers/sellerSalesController.js";
import checkSeller from "../middlewares/checkSeller.js";

const router = express.Router();

// Protected seller routes
router.get("/sales", checkSeller, getMySales);
router.get("/sales/stats", checkSeller, getSalesStats);

export default router;


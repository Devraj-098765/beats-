import express from "express";
import { createTrack, getMyTracks, getTrackById, updateTrack, deleteTrack, getActiveTracks } from "../controllers/trackController.js";
import checkSeller from "../middlewares/checkSeller.js";
import { uploadFiles } from "../utils/cloudinary.js";

const router = express.Router();

// Public route - get all active tracks
router.get("/active", getActiveTracks);

// Protected seller routes
// Use multer fields to handle both audio and image uploads
router.post("/", checkSeller, uploadFiles, createTrack);
router.get("/my-tracks", checkSeller, getMyTracks);
router.get("/:id", checkSeller, getTrackById);
router.put("/:id", checkSeller, uploadFiles, updateTrack);
router.delete("/:id", checkSeller, deleteTrack);

export default router;


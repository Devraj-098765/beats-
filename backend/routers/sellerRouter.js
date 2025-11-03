import express from "express";
import { signup, login, verifyEmail, getProfile, updateProfile, getAllSellers, uploadProfileImage, resendVerificationEmail, checkVerificationStatus } from "../controllers/sellerController.js";
import validationHandler from "../middlewares/validationHandler.js";
import { userAddSchema, userLoginSchema } from "../models/user.js";
import checkSeller from "../middlewares/checkSeller.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

router.post("/signup", validationHandler(userAddSchema), signup);
router.post("/login", validationHandler(userLoginSchema), login);
router.get("/check-verification", checkVerificationStatus);
router.post("/resend-verification", resendVerificationEmail);
router.get("/verify-email", verifyEmail);

// Public route - get all sellers (for musicians page)
router.get("/all", getAllSellers);

// Protected routes
router.get("/profile", checkSeller, getProfile);
router.post("/profile/upload-image", checkSeller, upload.single('image'), uploadProfileImage);
router.put("/profile", checkSeller, updateProfile);

export default router;


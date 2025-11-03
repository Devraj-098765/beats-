import express from "express";
import { login, signup, googleSignup, googleLogin, verifyEmail, setPassword, forgotPassword, resetPassword, getProfile, updateName, updatePassword, getPurchases, requestAccountDeletion, cancelAccountDeletion } from "../controllers/userController.js";
import validationHandler from "../middlewares/validationHandler.js";
import { userAddSchema, userLoginSchema } from "../models/user.js";
import checkAuth from "../middlewares/checkAuth.js";

const router = express.Router();

router.post("/signup", validationHandler(userAddSchema),signup);
router.post("/login", validationHandler(userLoginSchema), login);

// Google-first flow
router.post("/google-signup", googleSignup);
router.post("/google-login", googleLogin);
router.get("/verify-email", verifyEmail);
router.post("/set-password", setPassword);

// Password reset
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Protected routes
router.get("/profile", checkAuth, getProfile);
router.put("/profile", checkAuth, updateName);
router.put("/password", checkAuth, updatePassword);
router.get("/purchases", checkAuth, getPurchases);
router.delete("/account", checkAuth, requestAccountDeletion);
router.post("/account/cancel-deletion", checkAuth, cancelAccountDeletion);

export default router;
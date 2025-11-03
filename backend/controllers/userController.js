import User from "../models/user.js"
import createToken from "../utils/generateToken.js";
import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";

const signup = async (req, res) => {
  const { name, email, password, isAdmin } = req.body;
  const user = await User.findOne({ email })
  if (user) {
    return res.status(400).send("User already exists!!")
  }
  if (!password) {
    return res.status(400).send("Password is required for local signup");
  }
  const newUser = await User.create({
    name,
    email,
    password,
    isAdmin,
    provider: "local",
    emailVerified: false
  })

  // Generate verification token
  const token = crypto.randomBytes(32).toString("hex");
  newUser.verificationToken = token;
  newUser.verificationExpires = new Date(Date.now() + 1000 * 60 * 60); // 1 hour
  await newUser.save();

  // Send verification email
  const baseUrl = process.env.APP_BASE_URL || "http://localhost:5173/";
  const verifyUrl = `${baseUrl}#/verify-email?token=${token}`;

  try {
    await sendEmail({
      to: email,
      subject: "Verify your email",
      html: `<p>Welcome to Beats!</p>
             <p>Please verify your email address to complete your signup.</p>
             <p><a href="${verifyUrl}">Click here to verify your email</a></p>
             <p>This link expires in 1 hour.</p>
             <p>If you did not create an account, please ignore this email.</p>`
    });
  } catch (error) {
    console.error("Error sending verification email:", error);
    // Still return success but log the error
  }

  res.status(200).send({
    message: "User created successfully. Please check your email to verify your account.", 
    User: {
      name: newUser.name,
      email: newUser.email,
      isAdmin: newUser.isAdmin
    }
  });
}

const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(400).send("User doesn't exist of this email");
  }
  
  // Check if user has a password set
  if (!user.password) {
    return res.status(400).send({ error: "No password set for this account. Please set a password first." });
  }
  
  if (!(await user.matchPassword(password))) {
    return res.status(400).send({ error: "Invalid Password!!" })
  }
  
  if (!user.emailVerified) {
    return res.status(403).send("Email not verified");
  }

  // Check if account is scheduled for deletion - if user logs in, cancel deletion
  if (user.deletionScheduled && user.deletionDate) {
    if (new Date() < user.deletionDate) {
      // User logged in before deletion date - cancel the deletion
      user.deletionScheduled = false;
      user.deletionDate = undefined;
      await user.save();
    } else {
      // Deletion date has passed - delete the account
      await User.findByIdAndDelete(user._id);
      return res.status(400).send({ error: "Your account has been deleted. Please contact support if you need assistance." });
    }
  }
  
  createToken(res, user._id);
  res.status(200).send({
    message: "User logged in success!!", User: {
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin
    }
  });
}

// Google-first signup flow: create or update a user, send verification email
const googleSignup = async (req, res) => {
  const { email, name } = req.body;
  if (!email) return res.status(400).send("Email required");

  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name: name || email.split("@")[0],
      email,
      provider: "google",
      emailVerified: false
    });
  } else {
    if (user.emailVerified && user.provider === "local") {
      return res.status(400).send("User already exists and is verified");
    }
    user.provider = "google";
  }

  const token = crypto.randomBytes(32).toString("hex");
  user.verificationToken = token;
  user.verificationExpires = new Date(Date.now() + 1000 * 60 * 60);
  await user.save();

  const baseUrl = process.env.APP_BASE_URL || "http://localhost:5173/";
  const verifyUrl = `${baseUrl}#/verify-email?token=${token}`;

  try {
    await sendEmail({
      to: email,
      subject: "Verify your email",
      html: `<p>Welcome to Beatstars!</p>
             <p>Please verify your email address to complete your Google signup.</p>
             <p><a href="${verifyUrl}">Click here to verify your email</a></p>
             <p>This link expires in 1 hour.</p>
             <p>If you did not create an account, please ignore this email.</p>`
    });
    console.log(`✓ Verification email sent to ${email} for Google signup`);
  } catch (error) {
    console.error("Error sending verification email in googleSignup:", error);
    // Still return success but log the error so user can still proceed
    // The verification link can be resent later if needed
  }

  res.status(200).send({ message: "Verification email sent" });
};

// Google login flow: authenticate existing verified Google user
const googleLogin = async (req, res) => {
  const { email, googleId } = req.body;
  if (!email) return res.status(400).send("Email required");

  let user = await User.findOne({ email });
  
  // If user doesn't exist, redirect to signup
  if (!user) {
    return res.status(404).send({ message: "User not found. Please sign up first." });
  }

  // If user exists but is not verified or is local provider, handle accordingly
  if (user.provider === "local" && user.emailVerified) {
    return res.status(400).send("User already exists with email/password. Please use email login.");
  }

  // If user is Google provider and verified, log them in
  if (user.provider === "google" && user.emailVerified) {
    createToken(res, user._id);
    return res.status(200).send({ 
      message: "Login successful",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        provider: user.provider,
        isAdmin: user.isAdmin
      }
    });
  }

  // If user exists but not verified, send verification email
  const token = crypto.randomBytes(32).toString("hex");
  user.verificationToken = token;
  user.verificationExpires = new Date(Date.now() + 1000 * 60 * 60);
  user.provider = "google";
  await user.save();

  const baseUrl = process.env.APP_BASE_URL || "http://localhost:5173/";
  const verifyUrl = `${baseUrl}#/verify-email?token=${token}`;

  try {
    await sendEmail({
      to: email,
      subject: "Verify your email",
      html: `<p>Welcome to Beatstars!</p>
             <p>Please verify your email address to continue with Google login.</p>
             <p><a href="${verifyUrl}">Click here to verify your email</a></p>
             <p>This link expires in 1 hour.</p>
             <p>If you did not attempt to login, please ignore this email.</p>`
    });
    console.log(`✓ Verification email sent to ${email} for Google login`);
  } catch (error) {
    console.error("Error sending verification email in googleLogin:", error);
    // Still return success but log the error
  }

  res.status(200).send({ message: "Verification email sent. Please verify your email to login." });
};

const verifyEmail = async (req, res) => {
  const { token } = req.query;
  if (!token) return res.status(400).send("Token required");
  const user = await User.findOne({
    verificationToken: token,
    verificationExpires: { $gt: new Date() }
  });
  if (!user) return res.status(400).send("Invalid or expired token");

  user.emailVerified = true;
  await user.save();

  res.status(200).send({ message: "Email verified. You can now set your password.", token });
};

const setPassword = async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) return res.status(400).send("Token and password required");

  const user = await User.findOne({
    verificationToken: token,
    verificationExpires: { $gt: new Date() },
    emailVerified: true
  });
  if (!user) return res.status(400).send("Invalid or expired token");

  // Cancel scheduled deletion if user is setting password (they're active)
  if (user.deletionScheduled) {
    user.deletionScheduled = false;
    user.deletionDate = undefined;
  }

  user.password = password;
  // Update provider to local since user now has a password-based account
  user.provider = "local";
  user.verificationToken = undefined;
  user.verificationExpires = undefined;
  await user.save();

  createToken(res, user._id);

  res.status(200).send({ message: "Password set. Signup complete. You can now login with your email and password." });
};

export { signup, login, googleSignup, googleLogin, verifyEmail, setPassword };

// Forgot password: request reset link
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).send("Email required");
  const user = await User.findOne({ email });
  if (!user) {
    // Do not reveal if email exists
    return res.status(200).send({ message: "If that email exists, a reset link has been sent." });
  }
  const token = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = token;
  user.resetPasswordExpires = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes
  await user.save();

  const baseUrl = process.env.APP_BASE_URL || "http://localhost:5173/";
  const resetUrl = `${baseUrl}#/reset-password?token=${token}`;

  await sendEmail({
    to: user.email,
    subject: "Reset your password",
    html: `<p>You requested a password reset.</p>
           <p><a href="${resetUrl}">Click here to reset your password</a></p>
           <p>This link expires in 30 minutes.</p>`
  });

  res.status(200).send({ message: "If that email exists, a reset link has been sent." });
};

// Reset password using token
export const resetPassword = async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) return res.status(400).send("Token and password required");
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: new Date() }
  });
  if (!user) return res.status(400).send("Invalid or expired token");

  // Cancel scheduled deletion if user is resetting password (they're active)
  if (user.deletionScheduled) {
    user.deletionScheduled = false;
    user.deletionDate = undefined;
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  res.status(200).send({ message: "Password has been reset." });
};

// Get current user profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -verificationToken -verificationExpires -resetPasswordToken -resetPasswordExpires');
    if (!user) {
      return res.status(404).send({ error: "User not found" });
    }
    res.status(200).send({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        provider: user.provider,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        deletionScheduled: user.deletionScheduled || false,
        deletionDate: user.deletionDate || null
      }
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Update user name
export const updateName = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim().length < 1) {
      return res.status(400).send({ error: "Name is required and must be at least 1 character" });
    }
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).send({ error: "User not found" });
    }
    user.name = name.trim();
    await user.save();
    res.status(200).send({
      message: "Name updated successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Update user password
export const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).send({ error: "Current password and new password are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).send({ error: "New password must be at least 6 characters long" });
    }
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).send({ error: "User not found" });
    }
    if (!user.password) {
      return res.status(400).send({ error: "No password set for this account" });
    }
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).send({ error: "Current password is incorrect" });
    }
    user.password = newPassword;
    await user.save();
    res.status(200).send({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Get user purchases (placeholder - can be extended with Purchase model later)
export const getPurchases = async (req, res) => {
  try {
    // TODO: Implement actual purchase model and logic
    // For now, return empty array
    res.status(200).send({
      purchases: [],
      message: "No purchases yet"
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Request account deletion (schedules for 1 week from now)
export const requestAccountDeletion = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).send({ error: "User not found" });
    }

    // Schedule deletion for 1 week from now
    const deletionDate = new Date();
    deletionDate.setDate(deletionDate.getDate() + 7);

    user.deletionScheduled = true;
    user.deletionDate = deletionDate;
    await user.save();

    res.status(200).send({
      message: "Account deletion scheduled. Your account will be deleted in 7 days if you don't log in. Logging in will cancel the deletion.",
      deletionDate: deletionDate
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Cancel account deletion
export const cancelAccountDeletion = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).send({ error: "User not found" });
    }

    user.deletionScheduled = false;
    user.deletionDate = undefined;
    await user.save();

    res.status(200).send({
      message: "Account deletion cancelled successfully"
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};


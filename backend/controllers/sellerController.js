import User from "../models/user.js"
import createToken from "../utils/generateToken.js";
import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";

const signup = async (req, res) => {
  const { name, email, password } = req.body;
  const user = await User.findOne({ email })
  if (user) {
    return res.status(400).send("User already exists!!")
  }
  if (!password) {
    return res.status(400).send("Password is required for seller signup");
  }
  const newSeller = await User.create({
    name,
    email,
    password,
    isSeller: true,
    provider: "local",
    emailVerified: false
  })

  // Generate verification token
  const token = crypto.randomBytes(32).toString("hex");
  newSeller.verificationToken = token;
  // Set expiration to far future (essentially no expiration)
  newSeller.verificationExpires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10); // 10 years
  await newSeller.save();

  // Send verification email
  // Use SELLER_BASE_URL for sellers portal, fallback to main app URL
  const baseUrl = process.env.SELLER_BASE_URL || process.env.APP_BASE_URL || "http://localhost:5174/";
  const verifyUrl = `${baseUrl}#/sellers/verify-email?token=${token}`;

  try {
    await sendEmail({
      to: email,
      subject: "Verify your seller account",
      html: `<p>Welcome to Beats Seller Portal!</p>
             <p>Please verify your email address to complete your seller signup.</p>
             <p><a href="${verifyUrl}">Click here to verify your email</a></p>
             <p>If you did not create an account, please ignore this email.</p>`
    });
  } catch (error) {
    console.error("Error sending verification email:", error);
  }

  res.status(200).send({
    message: "Seller account created successfully. Please check your email to verify your account.", 
    seller: {
      name: newSeller.name,
      email: newSeller.email,
      isSeller: newSeller.isSeller
    }
  });
}

const login = async (req, res) => {
  const { email, password } = req.body;
  const seller = await User.findOne({ email, isSeller: true });
  if (!seller) {
    return res.status(400).send("Seller account doesn't exist with this email");
  }
  
  if (!seller.password) {
    return res.status(400).send({ error: "No password set for this account. Please set a password first." });
  }
  
  if (!(await seller.matchPassword(password))) {
    return res.status(400).send({ error: "Invalid Password!!" })
  }
  
  // Refresh seller from database to get latest emailVerified status
  const currentSeller = await User.findById(seller._id);
  if (!currentSeller) {
    return res.status(400).send({ error: "Seller account not found" });
  }
  
  console.log(`Login attempt for ${currentSeller.email}, emailVerified: ${currentSeller.emailVerified}`);
  
  if (!currentSeller.emailVerified) {
    // Offer to resend verification email
    return res.status(403).send({ 
      error: "Email not verified. Please verify your email first.",
      canResend: true,
      email: currentSeller.email
    });
  }

  // Check if account is scheduled for deletion
  if (currentSeller.deletionScheduled && currentSeller.deletionDate) {
    if (new Date() < currentSeller.deletionDate) {
      currentSeller.deletionScheduled = false;
      currentSeller.deletionDate = undefined;
      await currentSeller.save();
    } else {
      await User.findByIdAndDelete(currentSeller._id);
      return res.status(400).send({ error: "Your account has been deleted. Please contact support if you need assistance." });
    }
  }
  
  createToken(res, currentSeller._id);
  res.status(200).send({
    message: "Seller logged in successfully!!", 
    seller: {
      _id: currentSeller._id,
      name: currentSeller.name,
      email: currentSeller.email,
      isSeller: currentSeller.isSeller,
      emailVerified: currentSeller.emailVerified
    }
  });
}

const verifyEmail = async (req, res) => {
  const { token, email } = req.query;
  if (!token) return res.status(400).send({ error: "Token required" });
  
  // First, try to find seller by token (unverified)
  let seller = await User.findOne({
    verificationToken: token,
    isSeller: true,
    emailVerified: false
  });
  
  if (!seller) {
    // Token not found - could mean:
    // 1. Token was already used (verificationToken cleared after verification)
    // 2. Token is invalid
    // 3. Email is already verified
    
    // Try to find any seller that might have had this token (even if cleared now)
    // Since we clear the token after verification, we need a different approach
    
    // Check all verified sellers - if token is old/cleared, seller should be verified
    // We can't match by token anymore since it's cleared, so we'll check if email is verified
    // The frontend should handle showing a "already verified" message
    
    // For now, return a helpful message that allows login
    return res.status(400).send({ 
      error: "This verification link has already been used or is invalid. If you've already verified your email, you can login directly. Otherwise, please request a new verification email.",
      canLogin: true
    });
  }

  // Verify the email
  seller.emailVerified = true;
  seller.verificationToken = undefined;
  seller.verificationExpires = undefined;
  await seller.save();

  // Refresh the seller from database to ensure emailVerified is saved
  const verifiedSeller = await User.findById(seller._id);
  if (!verifiedSeller || !verifiedSeller.emailVerified) {
    console.error('Error: Email verification failed to save to database');
    return res.status(500).send({ error: "Failed to verify email. Please try again or contact support." });
  }

  // Automatically log in the seller by creating JWT token
  createToken(res, verifiedSeller._id);

  console.log(`✓ Email verified for seller: ${verifiedSeller.email}, emailVerified: ${verifiedSeller.emailVerified}`);

  res.status(200).send({ 
    message: "Email verified successfully!", 
    seller: {
      _id: verifiedSeller._id,
      name: verifiedSeller.name,
      email: verifiedSeller.email,
      isSeller: verifiedSeller.isSeller,
      emailVerified: verifiedSeller.emailVerified
    }
  });
};

const getProfile = async (req, res) => {
  try {
    const seller = await User.findById(req.seller._id).select('-password -verificationToken -verificationExpires -resetPasswordToken -resetPasswordExpires');
    if (!seller || !seller.isSeller) {
      return res.status(404).send({ error: "Seller not found" });
    }
    res.status(200).send({
      seller: {
        _id: seller._id,
        name: seller.name,
        email: seller.email,
        isSeller: seller.isSeller,
        emailVerified: seller.emailVerified,
        bio: seller.bio,
        location: seller.location,
        website: seller.website,
        socialLinks: seller.socialLinks,
        role: seller.role,
        genres: seller.genres,
        profileImage: seller.profileImage,
        createdAt: seller.createdAt
      }
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, email, bio, location, website, socialLinks, role, genres, profileImage } = req.body;
    const seller = await User.findById(req.seller._id);
    
    if (!seller || !seller.isSeller) {
      return res.status(404).send({ error: "Seller not found" });
    }

    // Update fields
    if (name !== undefined) seller.name = name;
    if (email !== undefined) {
      // Check if email is already taken by another user
      const existingUser = await User.findOne({ email, _id: { $ne: seller._id } });
      if (existingUser) {
        return res.status(400).send({ error: "Email already in use" });
      }
      seller.email = email;
      seller.emailVerified = false; // Require re-verification if email changes
    }
    if (bio !== undefined) seller.bio = bio;
    if (location !== undefined) seller.location = location;
    if (website !== undefined) seller.website = website;
    if (profileImage !== undefined) seller.profileImage = profileImage;
    if (role !== undefined) seller.role = role;
    if (genres !== undefined) seller.genres = genres;
    if (socialLinks !== undefined) {
      seller.socialLinks = {
        ...seller.socialLinks,
        ...socialLinks
      };
    }

    await seller.save();

    res.status(200).send({
      message: "Profile updated successfully",
      seller: {
        _id: seller._id,
        name: seller.name,
        email: seller.email,
        isSeller: seller.isSeller,
        emailVerified: seller.emailVerified,
        bio: seller.bio,
        location: seller.location,
        website: seller.website,
        socialLinks: seller.socialLinks,
        role: seller.role,
        genres: seller.genres,
        profileImage: seller.profileImage,
        createdAt: seller.createdAt
      }
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Get all sellers (for musicians page)
const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send({ error: 'No image file provided' });
    }

    const seller = await User.findById(req.seller._id);
    if (!seller || !seller.isSeller) {
      return res.status(404).send({ error: "Seller not found" });
    }

    // Generate the image URL (relative path that will be served statically)
    const imageUrl = `/uploads/images/${req.file.filename}`;
    
    // Update seller's profile image
    seller.profileImage = imageUrl;
    await seller.save();

    // Return full URL (constructing from request)
    const baseUrl = req.protocol + '://' + req.get('host');
    const fullImageUrl = baseUrl + imageUrl;

    res.status(200).send({
      message: 'Image uploaded successfully',
      imageUrl: fullImageUrl
    });
  } catch (error) {
    console.error('Error uploading image:', error);
    res.status(500).send({ error: error.message });
  }
};

const checkVerificationStatus = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).send({ error: "Email is required" });
    }

    const seller = await User.findOne({ email, isSeller: true });
    if (!seller) {
      return res.status(404).send({ error: "Seller account not found with this email" });
    }

    res.status(200).send({
      email: seller.email,
      emailVerified: seller.emailVerified || false,
      hasToken: !!seller.verificationToken,
      message: seller.emailVerified 
        ? "Email is verified. You can login." 
        : "Email is not verified. Please verify your email first."
    });
  } catch (error) {
    console.error("Error checking verification status:", error);
    res.status(500).send({ error: error.message });
  }
};

const resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).send({ error: "Email is required" });
    }

    const seller = await User.findOne({ email, isSeller: true });
    if (!seller) {
      return res.status(404).send({ error: "Seller account not found with this email" });
    }

    if (seller.emailVerified) {
      return res.status(400).send({ error: "Email is already verified. You can login directly." });
    }

    // Generate new verification token
    const token = crypto.randomBytes(32).toString("hex");
    seller.verificationToken = token;
    seller.verificationExpires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10); // 10 years
    await seller.save();

    // Send verification email
    const baseUrl = process.env.SELLER_BASE_URL || process.env.APP_BASE_URL || "http://localhost:5174/";
    const verifyUrl = `${baseUrl}#/sellers/verify-email?token=${token}`;

    try {
      await sendEmail({
        to: email,
        subject: "Verify your seller account",
        html: `<p>Welcome to Beats Seller Portal!</p>
               <p>Please verify your email address to complete your seller signup.</p>
               <p><a href="${verifyUrl}">Click here to verify your email</a></p>
               <p>If you did not create an account, please ignore this email.</p>`
      });

      res.status(200).send({
        message: "Verification email sent successfully. Please check your email."
      });
    } catch (error) {
      console.error("Error sending verification email:", error);
      res.status(500).send({ error: "Failed to send verification email. Please try again later." });
    }
  } catch (error) {
    console.error("Error in resendVerificationEmail:", error);
    res.status(500).send({ error: error.message });
  }
};

const getAllSellers = async (req, res) => {
  try {
    const { role, location, search } = req.query;
    
    let query = { 
      isSeller: true, 
      emailVerified: true 
    };

    if (location && location !== 'All Locations') {
      query.location = { $regex: location, $options: 'i' };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    const sellers = await User.find(query)
      .select('-password -verificationToken -verificationExpires -resetPasswordToken -resetPasswordExpires')
      .limit(100);

    // Get track counts for each seller
    const Track = (await import("../models/track.js")).default;
    const sellersWithStats = await Promise.all(
      sellers.map(async (seller) => {
        const trackCount = await Track.countDocuments({ sellerId: seller._id, isActive: true });
        
        // Calculate followers (placeholder - you can add actual followers system later)
        const followersNum = Math.floor(Math.random() * 5000) + 1000;
        
        return {
          _id: seller._id,
          name: seller.name,
          bio: seller.bio,
          location: seller.location,
          website: seller.website,
          socialLinks: seller.socialLinks,
          profileImage: seller.profileImage || null,
          tracks: trackCount,
          followers: followersNum > 1000 ? `${(followersNum / 1000).toFixed(1)}K` : followersNum.toString(),
          followersNum,
          role: seller.role || 'Producer', // Default role
          genres: seller.genres || [],
          rating: 4.5 + Math.random() * 0.5, // Placeholder rating
          price: '$150/track', // Placeholder price
          priceNum: 150
        };
      })
    );

    res.status(200).send({
      sellers: sellersWithStats,
      count: sellersWithStats.length
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

export { signup, login, verifyEmail, getProfile, updateProfile, getAllSellers, uploadProfileImage, resendVerificationEmail, checkVerificationStatus };

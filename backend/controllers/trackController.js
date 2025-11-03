import Track from "../models/track.js";
import { z } from "zod";
import { uploadAudioToCloudinary, uploadImageToCloudinary } from "../utils/cloudinary.js";

// Validation schema for track creation
export const trackSchema = z.object({
  title: z.string().min(1),
  genre: z.string().min(1),
  price: z.number().min(0),
  bpm: z.number().nullable().optional(),
  key: z.string().nullable().optional(),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
  audioFile: z.string().optional(),
  imageUrl: z.string().optional(),
  isActive: z.boolean().optional()
});

// Create a new track
export const createTrack = async (req, res) => {
  try {
    // Handle FormData - fields might be strings that need parsing
    const title = req.body.title;
    const genre = req.body.genre;
    const price = req.body.price;
    const bpm = req.body.bpm;
    const key = req.body.key;
    const description = req.body.description;
    const imageUrl = req.body.imageUrl;
    
    // Handle tags - can come as array or comma-separated string
    let tags = [];
    if (req.body.tags) {
      if (Array.isArray(req.body.tags)) {
        tags = req.body.tags;
      } else if (typeof req.body.tags === 'string') {
        tags = req.body.tags.split(',').map(t => t.trim()).filter(t => t);
      }
    } else if (Array.isArray(req.body['tags[]'])) {
      tags = req.body['tags[]'];
    }
    
    // Upload audio file to Cloudinary
    let audioFileUrl = '';
    if (req.files && req.files.audioFile && req.files.audioFile[0]) {
      try {
        const audioResult = await uploadAudioToCloudinary(req.files.audioFile[0]);
        audioFileUrl = audioResult.secure_url;
        console.log('Audio uploaded to Cloudinary:', audioFileUrl);
      } catch (uploadError) {
        console.error('Error uploading audio to Cloudinary:', uploadError);
        return res.status(500).send({ error: "Failed to upload audio file: " + uploadError.message });
      }
    } else if (req.body.audioFile) {
      // Fallback to URL if provided (for backward compatibility)
      audioFileUrl = req.body.audioFile;
    }
    
    if (!audioFileUrl) {
      return res.status(400).send({ error: "Audio file is required" });
    }
    
    // Upload image file to Cloudinary if provided
    let finalImageUrl = null;
    if (req.files && req.files.imageFile && req.files.imageFile[0]) {
      try {
        const imageResult = await uploadImageToCloudinary(req.files.imageFile[0]);
        finalImageUrl = imageResult.secure_url;
        console.log('Image uploaded to Cloudinary:', finalImageUrl);
      } catch (uploadError) {
        console.error('Error uploading image to Cloudinary:', uploadError);
        // Don't fail the request if image upload fails, just log it
      }
    } else if (imageUrl && imageUrl.trim()) {
      finalImageUrl = imageUrl.trim();
    }
    
    const track = await Track.create({
      title,
      sellerId: req.seller._id,
      genre,
      price: parseFloat(price),
      bpm: bpm ? parseInt(bpm) : null,
      key: key || null,
      description: description || '',
      tags: tags,
      audioFile: audioFileUrl,
      imageUrl: finalImageUrl
    });

    res.status(201).send({
      message: "Track created successfully",
      track
    });
  } catch (error) {
    console.error('Error creating track:', error);
    res.status(500).send({ error: error.message });
  }
};

// Get all tracks for the logged-in seller
export const getMyTracks = async (req, res) => {
  try {
    const tracks = await Track.find({ sellerId: req.seller._id })
      .sort({ createdAt: -1 });
    
    res.status(200).send({
      tracks,
      count: tracks.length
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Get a single track by ID (must belong to seller)
export const getTrackById = async (req, res) => {
  try {
    const track = await Track.findOne({
      _id: req.params.id,
      sellerId: req.seller._id
    });
    
    if (!track) {
      return res.status(404).send({ error: "Track not found" });
    }
    
    res.status(200).send({ track });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Update a track
export const updateTrack = async (req, res) => {
  try {
    // Handle FormData - fields might be strings that need parsing
    const title = req.body.title;
    const genre = req.body.genre;
    const price = req.body.price;
    const bpm = req.body.bpm;
    const key = req.body.key;
    const description = req.body.description;
    const imageUrl = req.body.imageUrl;
    const isActive = req.body.isActive === 'true' || req.body.isActive === true;
    
    // Handle tags
    let tags = undefined;
    if (req.body.tags !== undefined) {
      if (Array.isArray(req.body.tags)) {
        tags = req.body.tags;
      } else if (typeof req.body.tags === 'string') {
        tags = req.body.tags.split(',').map(t => t.trim()).filter(t => t);
      }
    } else if (Array.isArray(req.body['tags[]'])) {
      tags = req.body['tags[]'];
    }
    
    const track = await Track.findOne({
      _id: req.params.id,
      sellerId: req.seller._id
    });
    
    if (!track) {
      return res.status(404).send({ error: "Track not found" });
    }
    
    // Update fields
    if (title !== undefined) track.title = title;
    if (genre !== undefined) track.genre = genre;
    if (price !== undefined) track.price = parseFloat(price);
    if (bpm !== undefined) track.bpm = bpm ? parseInt(bpm) : null;
    if (key !== undefined) track.key = key;
    if (description !== undefined) track.description = description;
    if (tags !== undefined) {
      track.tags = Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()).filter(t => t) : []);
    }
    
    // Handle audio file upload (new file replaces old one)
    if (req.files && req.files.audioFile && req.files.audioFile[0]) {
      try {
        const audioResult = await uploadAudioToCloudinary(req.files.audioFile[0]);
        track.audioFile = audioResult.secure_url;
        console.log('Audio updated in Cloudinary:', track.audioFile);
      } catch (uploadError) {
        console.error('Error uploading audio to Cloudinary:', uploadError);
        return res.status(500).send({ error: "Failed to upload audio file: " + uploadError.message });
      }
    } else if (req.body.audioFile !== undefined) {
      track.audioFile = req.body.audioFile;
    }
    
    // Handle image file upload
    if (req.files && req.files.imageFile && req.files.imageFile[0]) {
      try {
        const imageResult = await uploadImageToCloudinary(req.files.imageFile[0]);
        track.imageUrl = imageResult.secure_url;
        console.log('Image updated in Cloudinary:', track.imageUrl);
      } catch (uploadError) {
        console.error('Error uploading image to Cloudinary:', uploadError);
        // Don't fail the request if image upload fails
      }
    } else if (imageUrl !== undefined) {
      track.imageUrl = imageUrl && imageUrl.trim() ? imageUrl.trim() : null;
    }
    
    if (isActive !== undefined) track.isActive = isActive;
    
    await track.save();
    
    res.status(200).send({
      message: "Track updated successfully",
      track
    });
  } catch (error) {
    console.error('Error updating track:', error);
    res.status(500).send({ error: error.message });
  }
};

// Delete a track
export const deleteTrack = async (req, res) => {
  try {
    const track = await Track.findOne({
      _id: req.params.id,
      sellerId: req.seller._id
    });
    
    if (!track) {
      return res.status(404).send({ error: "Track not found" });
    }
    
    await Track.findByIdAndDelete(req.params.id);
    
    res.status(200).send({
      message: "Track deleted successfully"
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Get all active tracks (public endpoint - for buyers to browse)
export const getActiveTracks = async (req, res) => {
  try {
    const { genre, search, limit = 50, skip = 0 } = req.query;
    
    const query = { isActive: true };
    if (genre && genre !== 'All') {
      query.genre = genre;
    }
    
    let tracks = await Track.find(query)
      .populate('sellerId', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    // Apply search filter if provided
    if (search) {
      const searchLower = search.toLowerCase();
      tracks = tracks.filter(track => 
        track.title.toLowerCase().includes(searchLower) ||
        track.genre.toLowerCase().includes(searchLower) ||
        (track.sellerId && track.sellerId.name.toLowerCase().includes(searchLower))
      );
    }
    
    res.status(200).send({
      tracks,
      count: tracks.length
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};


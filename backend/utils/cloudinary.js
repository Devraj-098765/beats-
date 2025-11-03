import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import { Readable } from 'stream';
import dotenv from 'dotenv';

// Ensure dotenv is loaded (in case this file is imported before app.js loads dotenv)
// DOTENVX_QUIET is set in package.json script to suppress messages
dotenv.config();

// Validate Cloudinary environment variables
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  console.error('❌ Cloudinary configuration missing!');
  console.error('Please set the following environment variables:');
  console.error('- CLOUDINARY_CLOUD_NAME');
  console.error('- CLOUDINARY_API_KEY');
  console.error('- CLOUDINARY_API_SECRET');
  console.error('\nCurrent values:');
  console.error('- CLOUDINARY_CLOUD_NAME:', cloudName || 'NOT SET');
  console.error('- CLOUDINARY_API_KEY:', apiKey ? 'SET (***' + apiKey.slice(-4) + ')' : 'NOT SET');
  console.error('- CLOUDINARY_API_SECRET:', apiSecret ? 'SET (***' + apiSecret.slice(-4) + ')' : 'NOT SET');
} else {
  console.log('✓ Cloudinary configured');
  console.log('- Cloud Name:', cloudName);
  console.log('- API Key:', '***' + apiKey.slice(-4));
}

// Configure Cloudinary
cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
});

// In-memory storage for multer (we'll upload to Cloudinary after receiving the file)
const storage = multer.memoryStorage();

// Multer middleware to accept files
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});

// Upload audio file to Cloudinary
export const uploadAudioToCloudinary = async (file) => {
  // Check if Cloudinary is configured
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your .env file.');
  }

  return new Promise((resolve, reject) => {
    // Use simpler upload options without transformations to avoid signature issues
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'beatstars/audio',
        resource_type: 'video', // Cloudinary uses 'video' resource type for audio files
        // Removed allowed_formats and transformation to avoid signature issues
        // Cloudinary will accept any audio format by default
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    // Convert buffer to stream
    const stream = Readable.from(file.buffer);
    stream.pipe(uploadStream);
  });
};

// Upload image to Cloudinary
export const uploadImageToCloudinary = async (file) => {
  // Check if Cloudinary is configured
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your .env file.');
  }

  return new Promise((resolve, reject) => {
    // Use simpler upload options - transformations can be applied when displaying images
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'beatstars/images',
        resource_type: 'image',
        // Removed transformation to avoid signature issues
        // We can apply transformations when displaying images using Cloudinary URLs
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    // Convert buffer to stream
    const stream = Readable.from(file.buffer);
    stream.pipe(uploadStream);
  });
};

// Multer middleware for audio files
export const uploadAudio = upload.single('audioFile');

// Multer middleware for images
export const uploadImage = upload.single('imageFile');

// Multer middleware for both audio and image
export const uploadFiles = upload.fields([
  { name: 'audioFile', maxCount: 1 },
  { name: 'imageFile', maxCount: 1 }
]);

// Helper function to delete file from Cloudinary
export const deleteFromCloudinary = async (publicId, resourceType = 'video') => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
    return result;
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
    throw error;
  }
};

// Helper function to extract public ID from Cloudinary URL
export const getPublicIdFromUrl = (url) => {
  if (!url || !url.includes('cloudinary.com')) {
    return null;
  }
  // Extract public_id from Cloudinary URL
  // Format: https://res.cloudinary.com/cloud_name/resource_type/upload/v1234567890/folder/file_name
  const matches = url.match(/\/upload\/v\d+\/(.+)\.(mp3|wav|ogg|m4a|jpg|png|webp)/);
  if (matches && matches[1]) {
    return matches[1];
  }
  return null;
};

export default cloudinary;


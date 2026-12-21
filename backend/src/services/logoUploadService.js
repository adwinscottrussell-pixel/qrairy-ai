const { v2: cloudinary } = require('cloudinary');
const { imageFolder } = require('../config/pageImageStorage');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Business logo upload — same Cloudinary pattern already used for voice
// audio in voiceService.js. One stable public_id per slug + overwrite:true
// means re-uploading a new logo replaces the old one at the same URL.
async function uploadLogo(buffer, slug) {
  const folder = imageFolder('logo'); // staging: its own folder and account, or an error
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { resource_type: 'image', folder, public_id: `logo-${slug}`, overwrite: true },
      (error, result) => { if (error) reject(error); else resolve(result); }
    );
    uploadStream.end(buffer);
  });
}

module.exports = { uploadLogo };

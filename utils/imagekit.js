const ImageKit = require('imagekit');
const sharp = require('sharp');

// Initialize ImageKit
const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});

/**
 * Optimize image using sharp before uploading
 * @param {Buffer} buffer - Image buffer
 * @param {number} maxWidth - Maximum width (default: 1200)
 * @param {number} maxHeight - Maximum height (default: 1200)
 * @param {number} quality - JPEG quality 1-100 (default: 85)
 * @returns {Promise<Buffer>} Optimized image buffer
 */
const optimizeImage = async (buffer, maxWidth = 1200, maxHeight = 1200, quality = 85) => {
    try {
        const image = sharp(buffer);
        const metadata = await image.metadata();

        // Resize if image is larger than max dimensions
        let pipeline = image;
        if (metadata.width > maxWidth || metadata.height > maxHeight) {
            pipeline = pipeline.resize(maxWidth, maxHeight, {
                fit: 'inside',
                withoutEnlargement: true,
            });
        }

        // Convert to JPEG and optimize
        const optimized = await pipeline
            .jpeg({ quality, progressive: true, mozjpeg: true })
            .toBuffer();

        console.log(`✅ Image optimized: ${(buffer.length / 1024).toFixed(2)}KB → ${(optimized.length / 1024).toFixed(2)}KB`);
        return optimized;
    } catch (error) {
        console.error('❌ Image optimization error:', error.message);
        // Return original buffer if optimization fails
        return buffer;
    }
};

/**
 * Convert base64 string to buffer
 * @param {string} base64String - Base64 encoded image string
 * @returns {Buffer} Image buffer
 */
const base64ToBuffer = (base64String) => {
    try {
        // Remove data URL prefix if present (e.g., "data:image/jpeg;base64,")
        const base64Data = base64String.includes(',') 
            ? base64String.split(',')[1] 
            : base64String;
        
        return Buffer.from(base64Data, 'base64');
    } catch (error) {
        throw new Error(`Invalid base64 string: ${error.message}`);
    }
};

/**
 * Upload image to ImageKit
 * @param {Buffer|string} imageData - Image buffer or base64 string
 * @param {string} fileName - File name for the image
 * @param {string} folder - Folder path in ImageKit (e.g., 'university-dinner/students')
 * @param {boolean} optimize - Whether to optimize image before upload (default: true)
 * @returns {Promise<Object>} ImageKit upload result with URL
 */
const uploadImage = async (imageData, fileName, folder = 'university-dinner', optimize = true) => {
    try {
        // Validate ImageKit configuration
        if (!process.env.IMAGEKIT_PUBLIC_KEY || !process.env.IMAGEKIT_PRIVATE_KEY || !process.env.IMAGEKIT_URL_ENDPOINT) {
            throw new Error('ImageKit configuration missing. Please set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT in your .env file');
        }

        // Convert base64 to buffer if needed
        let buffer;
        if (Buffer.isBuffer(imageData)) {
            buffer = imageData;
        } else if (typeof imageData === 'string') {
            buffer = base64ToBuffer(imageData);
        } else {
            throw new Error('Invalid image data. Expected Buffer or base64 string.');
        }

        // Optimize image if requested
        if (optimize) {
            buffer = await optimizeImage(buffer);
        }

        // Generate unique file name with timestamp
        const timestamp = Date.now();
        const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
        const uniqueFileName = `${timestamp}-${sanitizedFileName}`;

        // Upload to ImageKit
        const uploadResult = await imagekit.upload({
            file: buffer,
            fileName: uniqueFileName,
            folder: folder,
            useUniqueFileName: false, // We're handling uniqueness ourselves
        });

        console.log(`✅ Image uploaded to ImageKit: ${uploadResult.url}`);
        return {
            url: uploadResult.url,
            fileId: uploadResult.fileId,
            name: uploadResult.name,
            size: uploadResult.size,
        };
    } catch (error) {
        console.error('❌ ImageKit upload error:', error.message);
        throw new Error(`Failed to upload image to ImageKit: ${error.message}`);
    }
};

/**
 * Delete image from ImageKit
 * @param {string} fileId - ImageKit file ID
 * @returns {Promise<Object>} Deletion result
 */
const deleteImage = async (fileId) => {
    try {
        const result = await imagekit.deleteFile(fileId);
        console.log(`✅ Image deleted from ImageKit: ${fileId}`);
        return result;
    } catch (error) {
        console.error('❌ ImageKit deletion error:', error.message);
        throw new Error(`Failed to delete image from ImageKit: ${error.message}`);
    }
};

module.exports = {
    uploadImage,
    deleteImage,
    base64ToBuffer,
    optimizeImage,
};


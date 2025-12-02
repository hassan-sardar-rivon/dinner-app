const crypto = require('crypto');

/**
 * Generate a secure random token for student verification
 * @param {number} length - Token length in bytes (default: 32)
 * @returns {string} Secure random token (hex encoded)
 */
const generateSecureToken = (length = 32) => {
    return crypto.randomBytes(length).toString('hex');
};

/**
 * Generate a unique verification token for a student
 * Includes timestamp to ensure uniqueness
 * @returns {string} Unique verification token
 */
const generateVerificationToken = () => {
    const timestamp = Date.now().toString(36);
    const randomPart = crypto.randomBytes(16).toString('hex');
    return `${timestamp}-${randomPart}`;
};

module.exports = {
    generateSecureToken,
    generateVerificationToken,
};


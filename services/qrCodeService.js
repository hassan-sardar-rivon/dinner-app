const QRCode = require('qrcode');

/**
 * Generate QR code from student ID
 * @param {string} studentId - The student's ID
 * @returns {Promise<string>} - Base64 encoded QR code image
 */
const generateQRCode = async (studentId) => {
    try {
        const qrCodeDataURL = await QRCode.toDataURL(studentId, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            width: 300,
            margin: 1,
        });
        return qrCodeDataURL;
    } catch (error) {
        console.error('Error generating QR code:', error);
        throw new Error('Failed to generate QR code');
    }
};

module.exports = { generateQRCode };

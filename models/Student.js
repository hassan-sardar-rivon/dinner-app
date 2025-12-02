const mongoose = require('mongoose');

const studentSchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    rollNo: {
        type: String,
        required: true,
        unique: true,
    },
    department: {
        type: String,
        required: true,
    },
    semester: {
        type: String,
        required: true,
    },
    section: {
        type: String,
        required: true,
    },
    phoneNumber: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
    },
    studentImage: {
        type: String, // Legacy field - kept for backward compatibility
    },
    studentImageUrl: {
        type: String, // ImageKit URL for student image
    },
    paymentScreenshot: {
        type: String, // Legacy field - kept for backward compatibility
    },
    paymentImageUrl: {
        type: String, // ImageKit URL for payment screenshot
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid'],
        default: 'pending',
    },
    isCheckedIn: {
        type: Boolean,
        default: false,
    },
    verificationToken: {
        type: String,
        unique: true,
        sparse: true, // Allow null values but ensure uniqueness when present
    },
    cardSent: {
        type: Boolean,
        default: false,
    },
    verified: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true, // Automatically manages createdAt and updatedAt
});

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;

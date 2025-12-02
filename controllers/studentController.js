const Student = require('../models/Student');
const { uploadImage } = require('../utils/imagekit');
const { generateVerificationToken } = require('../utils/tokenGenerator');
const { generateQRCode } = require('../services/qrCodeService');
const { sendStudentCard } = require('../services/emailService');

// @desc    Register a new student
// @route   POST /api/students/register
// @access  Public
const registerStudent = async (req, res) => {
    try {
        const { name, rollNo, department, semester, section, phoneNumber, email, paymentStatus } = req.body;

        // Validate inputs
        if (!name || !rollNo || !department || !semester || !section || !phoneNumber || !email) {
            return res.status(400).json({
                message: 'Please provide all required fields'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                message: 'Please provide a valid email address'
            });
        }

        // Check if rollNo already exists
        const studentExists = await Student.findOne({ rollNo });
        if (studentExists) {
            return res.status(400).json({ message: 'Student with this Roll No already exists' });
        }

        // Check if email already exists
        const emailExists = await Student.findOne({ email: email.toLowerCase() });
        if (emailExists) {
            return res.status(400).json({ message: 'Student with this email already exists' });
        }

        // Images are no longer required - department logo will be used instead

        // Generate verification token
        const verificationToken = generateVerificationToken();

        // Save the student (no images required - department logo will be used in card)
        const student = await Student.create({
            name,
            rollNo,
            department,
            semester,
            section,
            phoneNumber,
            email: email.toLowerCase(),
            paymentStatus: paymentStatus || 'pending',
            verificationToken,
            cardSent: false,
            verified: false,
        });

        // Refresh student from database to ensure all fields are loaded
        const studentWithImage = await Student.findById(student._id).lean();

        // Generate QR code and send email
        try {
            // Generate QR code with verification token
            const qrCodeDataURL = await generateQRCode(verificationToken);

            // Send email with student card
            await sendStudentCard(studentWithImage, qrCodeDataURL);

            // Update cardSent status
            await Student.findByIdAndUpdate(student._id, { cardSent: true });

            console.log(`✅ Student registered and card emailed to ${studentWithImage.email}`);
        } catch (emailError) {
            console.error('❌ Error generating/sending card:', emailError.message);
            console.error('Error stack:', emailError.stack);
            // Don't fail the registration if card/email fails
        }

        res.status(201).json({
            success: true,
            message: 'Student registered successfully',
            student: {
                id: student._id,
                name: student.name,
                rollNo: student.rollNo,
                email: student.email,
                studentImageUrl: student.studentImageUrl,
                verificationToken: student.verificationToken,
            },
        });
    } catch (error) {
        console.error('❌ Registration error:', error);
        res.status(500).json({
            message: error.message || 'Server error'
        });
    }
};

// @desc    Verify Student QR Code
// @route   POST /api/students/verify-qr
// @access  Private (Club Member/Admin)
const verifyQR = async (req, res) => {
    try {
        const { qrData } = req.body; // qrData is the Student ID

        if (!qrData) {
            return res.status(400).json({ error: 'No QR data provided' });
        }

        // 1. Find Student
        const student = await Student.findById(qrData);

        // 2. Check Existence
        if (!student) {
            return res.status(404).json({ error: 'Invalid QR: Student not found' });
        }

        // 3. Check Payment
        if (student.paymentStatus !== 'paid') {
            return res.status(400).json({ error: 'Entry Denied: Payment is Pending' });
        }

        // 4. Check Duplicate Entry
        if (student.isCheckedIn) {
            return res.status(409).json({ error: 'Alert: Student has already checked in!' });
        }

        // 5. Success
        student.isCheckedIn = true;
        await student.save();

        res.status(200).json({
            message: 'Access Granted',
            student: {
                name: student.name,
                rollNo: student.rollNo,
                department: student.department,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Private
const getStudentById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate ID
        if (!id || id === 'undefined' || id === 'null') {
            return res.status(400).json({ message: 'Invalid student ID' });
        }

        // Validate MongoDB ObjectId format
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({ message: 'Invalid student ID format' });
        }

        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.json({
            success: true,
            student: {
                _id: student._id,
                id: student._id,
                name: student.name,
                rollNo: student.rollNo,
                department: student.department,
                semester: student.semester,
                section: student.section,
                phoneNumber: student.phoneNumber,
                email: student.email,
                studentImageUrl: student.studentImageUrl || student.studentImage,
                paymentImageUrl: student.paymentImageUrl || student.paymentScreenshot,
                paymentStatus: student.paymentStatus,
                isCheckedIn: student.isCheckedIn,
                verificationToken: student.verificationToken, // Include verificationToken for QR code
                cardSent: student.cardSent,
                verified: student.verified,
                createdAt: student.createdAt,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all students
// @route   GET /api/students
// @access  Private (Admin & Club Member)
const getStudents = async (req, res) => {
    try {
        const students = await Student.find({});
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private/Admin
const updateStudent = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (student) {
            student.name = req.body.name || student.name;
            student.rollNo = req.body.rollNo || student.rollNo;
            student.department = req.body.department || student.department;
            student.semester = req.body.semester || student.semester;
            student.section = req.body.section || student.section;
            student.phoneNumber = req.body.phoneNumber || student.phoneNumber;
            student.paymentStatus = req.body.paymentStatus || student.paymentStatus;
            student.isCheckedIn = req.body.isCheckedIn !== undefined ? req.body.isCheckedIn : student.isCheckedIn;

            const updatedStudent = await student.save();
            res.json(updatedStudent);
        } else {
            res.status(404).json({ message: 'Student not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private/Admin
const deleteStudent = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (student) {
            await student.deleteOne();
            res.json({ message: 'Student removed' });
        } else {
            res.status(404).json({ message: 'Student not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify student token
// @route   GET /api/verify
// @access  Public
const verifyToken = async (req, res) => {
    try {
        const { token } = req.query;

        if (!token) {
            return res.status(400).json({
                valid: false,
                message: 'Token is required'
            });
        }

        const student = await Student.findOne({ verificationToken: token });

        if (!student) {
            return res.status(404).json({
                valid: false,
                message: 'Invalid token'
            });
        }

        res.json({
            valid: true,
            student: {
                id: student._id,
                name: student.name,
                rollNo: student.rollNo,
                department: student.department,
                email: student.email,
                studentImageUrl: student.studentImageUrl || student.studentImage,
                paymentStatus: student.paymentStatus,
                verified: student.verified,
            },
        });
    } catch (error) {
        res.status(500).json({
            valid: false,
            message: error.message
        });
    }
};

// @desc    Resend student card (Admin only)
// @route   PATCH /api/admin/resend-card/:id
// @access  Private/Admin
const resendCard = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Generate QR code
        const qrCodeDataURL = await generateQRCode(student.verificationToken || student._id.toString());

        // Convert to plain object
        const studentData = student.toObject ? student.toObject() : student;

        // Send email
        await sendStudentCard(studentData, qrCodeDataURL);

        // Update cardSent status
        await Student.findByIdAndUpdate(student._id, { cardSent: true });

        res.json({
            success: true,
            message: 'Student card resent successfully',
        });
    } catch (error) {
        console.error('❌ Resend card error:', error);
        res.status(500).json({
            message: error.message || 'Failed to resend card'
        });
    }
};

module.exports = {
    registerStudent,
    verifyQR,
    getStudentById,
    getStudents,
    updateStudent,
    deleteStudent,
    verifyToken,
    resendCard,
};

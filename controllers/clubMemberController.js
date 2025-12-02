const User = require('../models/User');
const Student = require('../models/Student');
const mongoose = require('mongoose');

// @desc    Get all club members
// @route   GET /api/club-members
// @access  Private/Admin
const getClubMembers = async (req, res) => {
    try {
        const clubMembers = await User.find({ role: 'club_member' })
            .select('-password')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: clubMembers.length,
            clubMembers,
        });
    } catch (error) {
        console.error('Error fetching club members:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Get club member by ID
// @route   GET /api/club-members/:id
// @access  Private/Admin
const getClubMemberById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate ID
        if (!id || id === 'undefined' || id === 'null') {
            return res.status(400).json({ message: 'Invalid club member ID' });
        }

        // Validate MongoDB ObjectId format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid club member ID format' });
        }

        const clubMember = await User.findById(id).select('-password');

        if (!clubMember) {
            return res.status(404).json({ message: 'Club member not found' });
        }

        // Ensure it's a club member
        if (clubMember.role !== 'club_member') {
            return res.status(400).json({ message: 'User is not a club member' });
        }

        res.json({
            success: true,
            clubMember: {
                _id: clubMember._id,
                id: clubMember._id,
                name: clubMember.name,
                email: clubMember.email,
                role: clubMember.role,
                createdAt: clubMember.createdAt,
                updatedAt: clubMember.updatedAt,
            },
        });
    } catch (error) {
        console.error('Error fetching club member:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Create a new club member
// @route   POST /api/club-members
// @access  Private/Admin
const createClubMember = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Please provide name, email, and password',
            });
        }

        // Check if user already exists
        const userExists = await User.findOne({ email: email.toLowerCase() });

        if (userExists) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        // Create club member
        const clubMember = await User.create({
            name,
            email: email.toLowerCase(),
            password,
            role: 'club_member', // Force role to club_member
        });

        res.status(201).json({
            success: true,
            message: 'Club member created successfully',
            clubMember: {
                _id: clubMember._id,
                name: clubMember.name,
                email: clubMember.email,
                role: clubMember.role,
                createdAt: clubMember.createdAt,
            },
        });
    } catch (error) {
        console.error('Error creating club member:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Update club member
// @route   PUT /api/club-members/:id
// @access  Private/Admin
const updateClubMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password } = req.body;

        // Validate ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid club member ID format' });
        }

        const clubMember = await User.findById(id);

        if (!clubMember) {
            return res.status(404).json({ message: 'Club member not found' });
        }

        // Ensure it's a club member
        if (clubMember.role !== 'club_member') {
            return res.status(400).json({ message: 'User is not a club member' });
        }

        // Update fields
        if (name) clubMember.name = name;
        if (email) {
            // Check if email is already taken by another user
            const emailExists = await User.findOne({
                email: email.toLowerCase(),
                _id: { $ne: id },
            });

            if (emailExists) {
                return res.status(400).json({ message: 'Email already in use' });
            }

            clubMember.email = email.toLowerCase();
        }
        if (password) clubMember.password = password; // Will be hashed by pre-save hook

        const updatedClubMember = await clubMember.save();

        res.json({
            success: true,
            message: 'Club member updated successfully',
            clubMember: {
                _id: updatedClubMember._id,
                name: updatedClubMember.name,
                email: updatedClubMember.email,
                role: updatedClubMember.role,
                updatedAt: updatedClubMember.updatedAt,
            },
        });
    } catch (error) {
        console.error('Error updating club member:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Delete club member
// @route   DELETE /api/club-members/:id
// @access  Private/Admin
const deleteClubMember = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid club member ID format' });
        }

        const clubMember = await User.findById(id);

        if (!clubMember) {
            return res.status(404).json({ message: 'Club member not found' });
        }

        // Ensure it's a club member
        if (clubMember.role !== 'club_member') {
            return res.status(400).json({ message: 'User is not a club member' });
        }

        await clubMember.deleteOne();

        res.json({
            success: true,
            message: 'Club member deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting club member:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Set student check-in status (Club Member only)
// @route   PATCH /api/club-members/students/:id/check-in
// @access  Private/Club Member
const setStudentCheckIn = async (req, res) => {
    try {
        const { id } = req.params;
        const { isCheckedIn } = req.body;

        // Validate ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid student ID format' });
        }

        // Validate isCheckedIn is boolean
        if (typeof isCheckedIn !== 'boolean') {
            return res.status(400).json({ message: 'isCheckedIn must be a boolean value' });
        }

        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Update check-in status
        student.isCheckedIn = isCheckedIn;
        await student.save();

        res.json({
            success: true,
            message: `Student ${isCheckedIn ? 'checked in' : 'check-in removed'} successfully`,
            student: {
                _id: student._id,
                name: student.name,
                rollNo: student.rollNo,
                isCheckedIn: student.isCheckedIn,
            },
        });
    } catch (error) {
        console.error('Error setting student check-in:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Set student verification status (Club Member only)
// @route   PATCH /api/club-members/students/:id/verify
// @access  Private/Club Member
const setStudentVerification = async (req, res) => {
    try {
        const { id } = req.params;
        const { verified } = req.body;

        // Validate ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid student ID format' });
        }

        // Validate verified is boolean
        if (typeof verified !== 'boolean') {
            return res.status(400).json({ message: 'verified must be a boolean value' });
        }

        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Update verification status
        student.verified = verified;
        await student.save();

        res.json({
            success: true,
            message: `Student ${verified ? 'verified' : 'verification removed'} successfully`,
            student: {
                _id: student._id,
                name: student.name,
                rollNo: student.rollNo,
                verified: student.verified,
            },
        });
    } catch (error) {
        console.error('Error setting student verification:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

// @desc    Set student payment status (Club Member only)
// @route   PATCH /api/club-members/students/:id/payment-status
// @access  Private/Club Member
const setStudentPaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentStatus } = req.body;

        // Validate ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid student ID format' });
        }

        // Validate paymentStatus
        if (!paymentStatus || !['pending', 'paid'].includes(paymentStatus)) {
            return res.status(400).json({
                message: 'paymentStatus must be either "pending" or "paid"',
            });
        }

        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Update payment status
        student.paymentStatus = paymentStatus;
        await student.save();

        res.json({
            success: true,
            message: `Student payment status updated to ${paymentStatus}`,
            student: {
                _id: student._id,
                name: student.name,
                rollNo: student.rollNo,
                paymentStatus: student.paymentStatus,
            },
        });
    } catch (error) {
        console.error('Error setting student payment status:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
};

module.exports = {
    getClubMembers,
    getClubMemberById,
    createClubMember,
    updateClubMember,
    deleteClubMember,
    setStudentCheckIn,
    setStudentVerification,
    setStudentPaymentStatus,
};


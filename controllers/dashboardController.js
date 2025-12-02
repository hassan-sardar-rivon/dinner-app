const Student = require('../models/Student');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private (Admin & Club Member)
const getDashboardStats = async (req, res) => {
    try {
        // Get ticket price from environment variable (default: 2000)
        const TICKET_PRICE = parseFloat(process.env.TICKET_PRICE || 2000);

        // Get all students
        const allStudents = await Student.find({});

        // Calculate statistics
        const totalStudents = allStudents.length;
        const verifiedStudents = allStudents.filter(s => s.paymentStatus === 'paid').length;
        const pendingVerification = allStudents.filter(s => s.paymentStatus === 'pending').length;
        
        // Calculate total revenue (only from paid students)
        const totalRevenue = verifiedStudents * TICKET_PRICE;

        // Get recent registrations (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentRegistrations = allStudents.filter(s => 
            s.createdAt && new Date(s.createdAt) >= sevenDaysAgo
        ).length;

        res.json({
            success: true,
            stats: {
                totalStudents,
                verifiedStudents,
                pendingVerification,
                totalRevenue,
                recentRegistrations,
                ticketPrice: TICKET_PRICE, // Payment per head
            },
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error',
        });
    }
};

module.exports = { getDashboardStats };


const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { adminOrClubMember } = require('../middleware/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Dashboard statistics
 */

/**
 * @swagger
 * /api/dashboard/stats:
 *   get:
 *     summary: Get dashboard statistics (Admin & Club Member)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 stats:
 *                   type: object
 *                   properties:
 *                     totalStudents:
 *                       type: number
 *                     verifiedStudents:
 *                       type: number
 *                     pendingVerification:
 *                       type: number
 *                     totalRevenue:
 *                       type: number
 *                     recentRegistrations:
 *                       type: number
 *       401:
 *         description: Not authorized
 */
router.get('/stats', protect, adminOrClubMember, getDashboardStats);

module.exports = router;


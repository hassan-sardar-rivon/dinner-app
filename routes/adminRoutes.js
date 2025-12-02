const express = require('express');
const router = express.Router();
const { resendCard } = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin operations
 */

/**
 * @swagger
 * /api/admin/resend-card/{id}:
 *   patch:
 *     summary: Resend student card email (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Student ID
 *     responses:
 *       200:
 *         description: Card resent successfully
 *       404:
 *         description: Student not found
 *       401:
 *         description: Not authorized
 *       500:
 *         description: Server error
 */
router.patch('/resend-card/:id', protect, admin, resendCard);

module.exports = router;


const express = require('express');
const router = express.Router();
const {
    getClubMembers,
    getClubMemberById,
    createClubMember,
    updateClubMember,
    deleteClubMember,
    setStudentCheckIn,
    setStudentVerification,
    setStudentPaymentStatus,
} = require('../controllers/clubMemberController');
const { protect } = require('../middleware/authMiddleware');
const { admin, clubMember } = require('../middleware/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Club Members
 *   description: Club member management and student operations
 */

/**
 * @swagger
 * /api/club-members:
 *   get:
 *     summary: Get all club members (Admin only)
 *     tags: [Club Members]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of club members
 *       401:
 *         description: Not authorized
 */
router.get('/', protect, admin, getClubMembers);

/**
 * @swagger
 * /api/club-members/{id}:
 *   get:
 *     summary: Get club member by ID (Admin only)
 *     tags: [Club Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Club member data
 *       404:
 *         description: Club member not found
 *       401:
 *         description: Not authorized
 */
router.get('/:id', protect, admin, getClubMemberById);

/**
 * @swagger
 * /api/club-members:
 *   post:
 *     summary: Create a new club member (Admin only)
 *     tags: [Club Members]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Club member created successfully
 *       400:
 *         description: Invalid data or user already exists
 *       401:
 *         description: Not authorized
 */
router.post('/', protect, admin, createClubMember);

/**
 * @swagger
 * /api/club-members/{id}:
 *   put:
 *     summary: Update a club member (Admin only)
 *     tags: [Club Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Club member updated
 *       404:
 *         description: Club member not found
 *       401:
 *         description: Not authorized
 */
router.put('/:id', protect, admin, updateClubMember);

/**
 * @swagger
 * /api/club-members/{id}:
 *   delete:
 *     summary: Delete a club member (Admin only)
 *     tags: [Club Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Club member deleted
 *       404:
 *         description: Club member not found
 *       401:
 *         description: Not authorized
 */
router.delete('/:id', protect, admin, deleteClubMember);

/**
 * @swagger
 * /api/club-members/students/{id}/check-in:
 *   patch:
 *     summary: Set student check-in status (Club Member only)
 *     tags: [Club Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - isCheckedIn
 *             properties:
 *               isCheckedIn:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Student check-in status updated
 *       404:
 *         description: Student not found
 *       401:
 *         description: Not authorized
 */
router.patch('/students/:id/check-in', protect, clubMember, setStudentCheckIn);

/**
 * @swagger
 * /api/club-members/students/{id}/verify:
 *   patch:
 *     summary: Set student verification status (Club Member only)
 *     tags: [Club Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - verified
 *             properties:
 *               verified:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Student verification status updated
 *       404:
 *         description: Student not found
 *       401:
 *         description: Not authorized
 */
router.patch('/students/:id/verify', protect, clubMember, setStudentVerification);

/**
 * @swagger
 * /api/club-members/students/{id}/payment-status:
 *   patch:
 *     summary: Set student payment status (Club Member only)
 *     tags: [Club Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - paymentStatus
 *             properties:
 *               paymentStatus:
 *                 type: string
 *                 enum: [pending, paid]
 *     responses:
 *       200:
 *         description: Student payment status updated
 *       404:
 *         description: Student not found
 *       401:
 *         description: Not authorized
 */
router.patch('/students/:id/payment-status', protect, clubMember, setStudentPaymentStatus);

module.exports = router;


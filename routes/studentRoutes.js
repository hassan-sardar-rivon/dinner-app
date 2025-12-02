const express = require('express');
const router = express.Router();
const {
    registerStudent,
    verifyQR,
    getStudentById,
    getStudents,
    updateStudent,
    deleteStudent,
    verifyToken,
    resendCard,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/roleMiddleware');

/**
 * @swagger
 * /api/students/register:
 *   post:
 *     summary: Register a new student (Admin only)
 *     tags: [Students]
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
 *               - rollNo
 *               - department
 *               - semester
 *               - section
 *               - phoneNumber
 *               - email
 *             properties:
 *               name:
 *                 type: string
 *               rollNo:
 *                 type: string
 *               department:
 *                 type: string
 *               semester:
 *                 type: string
 *               section:
 *                 type: string
 *               phoneNumber:
 *                 type: string
 *               email:
 *                 type: string
 *               paymentStatus:
 *                 type: string
 *                 enum: [pending, paid]
 *               studentImage:
 *                 type: string
 *                 description: URL for student image
 *               paymentScreenshot:
 *                 type: string
 *                 description: URL for payment screenshot
 *     responses:
 *       201:
 *         description: Student registered successfully
 *       400:
 *         description: Invalid data or student already exists
 *       401:
 *         description: Not authorized
 *       500:
 *         description: Server error
 */

// Student registration route (no file uploads needed)
router.post('/register', 
    protect, 
    admin, 
    registerStudent
);

/**
 * @swagger
 * /api/students/verify-qr:
 *   post:
 *     summary: Verify Student QR Code (Gatekeeper)
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - qrData
 *             properties:
 *               qrData:
 *                 type: string
 *                 description: Student ID from QR code
 *     responses:
 *       200:
 *         description: Access Granted
 *       400:
 *         description: Entry Denied (Payment Pending) or Invalid Request
 *       404:
 *         description: Invalid QR (Student not found)
 *       409:
 *         description: Student has already checked in
 *       500:
 *         description: Server error
 */
router.post('/verify-qr', protect, verifyQR);

/**
 * @swagger
 * /api/students/{id}:
 *   get:
 *     summary: Get student by ID
 *     tags: [Students]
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
 *         description: Student data
 *       404:
 *         description: Student not found
 *       401:
 *         description: Not authorized
 */
router.get('/:id', protect, getStudentById);

/**
 * @swagger
 * /api/students:
 *   get:
 *     summary: Get all students
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of students
 *       401:
 *         description: Not authorized
 */
router.route('/').get(protect, getStudents);

/**
 * @swagger
 * /api/students/{id}:
 *   put:
 *     summary: Update a student (Admin only)
 *     tags: [Students]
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
 *               rollNo:
 *                 type: string
 *               department:
 *                 type: string
 *               paymentStatus:
 *                 type: string
 *               isCheckedIn:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Student updated
 *       404:
 *         description: Student not found
 *       401:
 *         description: Not authorized
 *   delete:
 *     summary: Delete a student (Admin only)
 *     tags: [Students]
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
 *         description: Student removed
 *       404:
 *         description: Student not found
 *       401:
 *         description: Not authorized
 */
router
    .route('/:id')
    .put(protect, admin, updateStudent)
    .delete(protect, admin, deleteStudent);

module.exports = router;

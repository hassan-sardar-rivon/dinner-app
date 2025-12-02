const express = require('express');
const router = express.Router();
const { verifyToken } = require('../controllers/studentController');

/**
 * @swagger
 * tags:
 *   name: Verify
 *   description: Student verification
 */

/**
 * @swagger
 * /api/verify:
 *   get:
 *     summary: Verify student token
 *     tags: [Verify]
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Verification token from QR code
 *     responses:
 *       200:
 *         description: Token is valid
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 valid:
 *                   type: boolean
 *                 student:
 *                   type: object
 *       400:
 *         description: Token is required
 *       404:
 *         description: Invalid token
 */
router.get('/', verifyToken);

module.exports = router;


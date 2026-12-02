/**
 * Admin-only routes under /api/admin for platform stats and user listing.
 */
const express = require('express');
const { getStats, getUsers } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/users', getUsers);

module.exports = router;

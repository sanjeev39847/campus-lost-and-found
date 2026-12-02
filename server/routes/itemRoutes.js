/**
 * Item and claim routes under /api/items.
 */
const express = require('express');
const {
  getItems,
  getMyItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');
const { createClaim, getItemClaims } = require('../controllers/claimController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getItems);
router.get('/mine', protect, getMyItems);
router.post('/', protect, upload.single('image'), createItem);

router.get('/:id', getItemById);
router.put('/:id', protect, upload.single('image'), updateItem);
router.delete('/:id', protect, deleteItem);

router.post('/:id/claims', protect, createClaim);
router.get('/:id/claims', protect, getItemClaims);

module.exports = router;

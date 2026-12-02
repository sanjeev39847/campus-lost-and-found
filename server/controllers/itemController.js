/**
 * Item controller handling CRUD operations, search/filtering, and user post listings.
 */
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { uploadsDir } = require('../middleware/uploadMiddleware');

function removeUploadedFile(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;
  const filename = path.basename(imageUrl);
  const fullPath = path.join(uploadsDir, filename);
  fs.unlink(fullPath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error('Failed to remove old upload:', err.message);
    }
  });
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/items
 * Supports query params: search, type, category, status.
 */
async function getItems(req, res, next) {
  try {
    const { search, type, category, status } = req.query;
    const filter = {};

    if (type && Item.TYPES.includes(type)) {
      filter.type = type;
    }
    if (category && Item.CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (status && Item.STATUSES.includes(status)) {
      filter.status = status;
    }
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { location: regex }];
    }

    const items = await Item.find(filter)
      .populate('postedBy', 'name email role')
      .sort({ createdAt: -1 });

    return res.json(items);
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/items/mine
 * Returns items created by the authenticated user along with claims received for each item.
 */
async function getMyItems(req, res, next) {
  try {
    const items = await Item.find({ postedBy: req.user._id })
      .populate('postedBy', 'name email role')
      .sort({ createdAt: -1 })
      .lean();

    const itemIds = items.map((item) => item._id);
    const claims = await Claim.find({ item: { $in: itemIds } })
      .populate('claimedBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    const claimsByItem = claims.reduce((acc, claim) => {
      const key = claim.item.toString();
      if (!acc[key]) acc[key] = [];
      acc[key].push(claim);
      return acc;
    }, {});

    const enriched = items.map((item) => ({
      ...item,
      claims: claimsByItem[item._id.toString()] || [],
    }));

    return res.json(enriched);
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/items/:id
 */
async function getItemById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    const item = await Item.findById(id).populate('postedBy', 'name email role');
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    return res.json(item);
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/items
 */
async function createItem(req, res, next) {
  try {
    const { title, description, category, type, location, date } = req.body;

    if (!title || !description || !category || !type || !location || !date) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

    const item = await Item.create({
      title: title.trim(),
      description: description.trim(),
      category,
      type,
      location: location.trim(),
      date,
      imageUrl,
      postedBy: req.user._id,
    });

    const populated = await item.populate('postedBy', 'name email role');
    return res.status(201).json(populated);
  } catch (err) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return next(err);
  }
}

/**
 * PUT /api/items/:id
 * Allows the original poster to update item details or mark status as Open/Resolved.
 */
async function updateItem(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    const item = await Item.findById(id);
    if (!item) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.postedBy.toString() !== req.user._id.toString()) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(403).json({ message: 'Only the poster can edit this item' });
    }

    const { title, description, category, type, location, date, status, removeImage } = req.body;

    if (title !== undefined) item.title = title.trim();
    if (description !== undefined) item.description = description.trim();
    if (category !== undefined) item.category = category;
    if (type !== undefined) item.type = type;
    if (location !== undefined) item.location = location.trim();
    if (date !== undefined) item.date = date;
    if (status !== undefined) item.status = status;

    if (req.file) {
      removeUploadedFile(item.imageUrl);
      item.imageUrl = `/uploads/${req.file.filename}`;
    } else if (removeImage === 'true') {
      removeUploadedFile(item.imageUrl);
      item.imageUrl = '';
    }

    await item.save();
    const populated = await item.populate('postedBy', 'name email role');
    return res.json(populated);
  } catch (err) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return next(err);
  }
}

/**
 * DELETE /api/items/:id
 * Allows either the poster or an admin to delete an item and its associated claims.
 */
async function deleteItem(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const isOwner = item.postedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    removeUploadedFile(item.imageUrl);
    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();

    return res.json({ message: 'Item deleted successfully' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getItems,
  getMyItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
};

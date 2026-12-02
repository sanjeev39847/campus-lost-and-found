/**
 * Claim controller for submitting and reading claims/contact messages on items.
 */
const mongoose = require('mongoose');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

/**
 * POST /api/items/:id/claims
 */
async function createClaim(req, res, next) {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }
    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Please include a short message with your claim' });
    }

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    if (item.postedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot claim your own post' });
    }
    if (item.status === 'Resolved') {
      return res.status(400).json({ message: 'This item is already marked as Resolved' });
    }

    const claim = await Claim.create({
      item: item._id,
      claimedBy: req.user._id,
      message: message.trim(),
    });

    const populated = await claim.populate('claimedBy', 'name email');
    return res.status(201).json(populated);
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/items/:id/claims
 * Poster and admins see all claims for the item; other users see only their own claims.
 */
async function getItemClaims(req, res, next) {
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

    const query = isOwner || isAdmin ? { item: item._id } : { item: item._id, claimedBy: req.user._id };
    const claims = await Claim.find(query)
      .populate('claimedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.json(claims);
  } catch (err) {
    return next(err);
  }
}

module.exports = { createClaim, getItemClaims };

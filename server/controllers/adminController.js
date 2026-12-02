/**
 * Admin controller providing platform summary statistics and user management data.
 */
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

/**
 * GET /api/admin/stats
 */
async function getStats(_req, res, next) {
  try {
    const [totalItems, totalLost, totalFound, totalOpen, totalResolved, totalUsers, totalClaims] =
      await Promise.all([
        Item.countDocuments(),
        Item.countDocuments({ type: 'Lost' }),
        Item.countDocuments({ type: 'Found' }),
        Item.countDocuments({ status: 'Open' }),
        Item.countDocuments({ status: 'Resolved' }),
        User.countDocuments(),
        Claim.countDocuments(),
      ]);

    return res.json({
      totalItems,
      totalLost,
      totalFound,
      totalOpen,
      totalResolved,
      totalUsers,
      totalClaims,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/users
 */
async function getUsers(_req, res, next) {
  try {
    const [users, postCounts] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }).lean(),
      Item.aggregate([{ $group: { _id: '$postedBy', count: { $sum: 1 } } }]),
    ]);

    const countMap = postCounts.reduce((acc, entry) => {
      if (entry._id) acc[entry._id.toString()] = entry.count;
      return acc;
    }, {});

    const enriched = users.map((u) => ({
      ...u,
      postCount: countMap[u._id.toString()] || 0,
    }));

    return res.json(enriched);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getStats, getUsers };

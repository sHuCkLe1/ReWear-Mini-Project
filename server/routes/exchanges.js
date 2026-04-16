import express from 'express';
import { body, validationResult } from 'express-validator';
import { protect } from '../middleware/auth.js';
import Exchange from '../models/Exchange.js';
import Item from '../models/Item.js';
import User from '../models/User.js';

const router = express.Router();
const POINTS_PER_ITEM = 10;

// GET /api/exchanges/config - public config for frontend
router.get('/config', (req, res) => {
  res.json({ pointsPerItem: POINTS_PER_ITEM });
});

const populateExchange = (ex) =>
  ex
    .populate('itemRequested')
    .populate('owner', 'name email')
    .populate('requester', 'name email')
    .populate('offeredItem');

/**
 * POST /api/exchanges
 * Create exchange request (swap or points)
 */
router.post('/', protect, [
  body('itemId').notEmpty().withMessage('Item is required'),
  body('type').isIn(['swap', 'points']).withMessage('Type must be swap or points'),
  body('offeredItemId').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { itemId, type, offeredItemId, message } = req.body;

    const item = await Item.findById(itemId).populate('owner');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (!item.isAvailable) return res.status(400).json({ message: 'Item is no longer available' });
    if (item.owner._id.toString() === req.user.id) {
      return res.status(400).json({ message: 'Cannot request your own item' });
    }

    const existing = await Exchange.findOne({
      itemRequested: itemId,
      requester: req.user.id,
      status: { $in: ['pending', 'accepted', 'in_progress'] }
    });
    if (existing) return res.status(400).json({ message: 'You already have an active request for this item' });

    const acceptedForItem = await Exchange.findOne({
      itemRequested: itemId,
      status: { $in: ['accepted', 'in_progress'] }
    });
    if (acceptedForItem) return res.status(400).json({ message: 'This item already has an accepted exchange' });

    let offeredItem = null;
    let pointsUsed = 0;

    if (type === 'swap') {
      if (!offeredItemId) return res.status(400).json({ message: 'Please select an item to offer' });
      offeredItem = await Item.findById(offeredItemId);
      if (!offeredItem) return res.status(404).json({ message: 'Offered item not found' });
      if (offeredItem.owner.toString() !== req.user.id) {
        return res.status(403).json({ message: 'You can only offer your own items' });
      }
      if (!offeredItem.isAvailable) return res.status(400).json({ message: 'Offered item is not available' });
      if (offeredItem._id.toString() === itemId) {
        return res.status(400).json({ message: 'Cannot offer the same item' });
      }
    } else {
      const user = await User.findById(req.user.id);
      const points = typeof user?.points === 'number' ? user.points : (user ? 20 : 0);
      if (points < POINTS_PER_ITEM) {
        return res.status(400).json({ message: `You need ${POINTS_PER_ITEM} points. You have ${points}.` });
      }
      pointsUsed = POINTS_PER_ITEM;
      await User.findByIdAndUpdate(req.user.id, { $inc: { points: -POINTS_PER_ITEM } });
    }

    const exchange = await Exchange.create({
      itemRequested: itemId,
      owner: item.owner._id,
      requester: req.user.id,
      type,
      offeredItem: offeredItem?._id,
      pointsUsed,
      message: message || ''
    });

    await populateExchange(Exchange.findById(exchange._id));
    const populated = await Exchange.findById(exchange._id)
      .populate('itemRequested')
      .populate('owner', 'name email')
      .populate('requester', 'name email')
      .populate('offeredItem');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/exchanges
 * Get user's exchanges (sent + received)
 */
router.get('/', protect, async (req, res) => {
  try {
    const { type } = req.query;
    let query = {};
    if (type === 'sent') {
      query.requester = req.user.id;
    } else if (type === 'received') {
      query.owner = req.user.id;
    } else {
      query.$or = [
        { requester: req.user.id },
        { owner: req.user.id }
      ];
    }

    const exchanges = await Exchange.find(query)
      .populate('itemRequested')
      .populate('owner', 'name email')
      .populate('requester', 'name email')
      .populate('offeredItem')
      .sort({ createdAt: -1 });

    res.json(exchanges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * PUT /api/exchanges/:id
 * Accept or reject (owner only)
 */
router.put('/:id', protect, [
  body('status').isIn(['accepted', 'rejected']).withMessage('Status must be accepted or rejected')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const exchange = await Exchange.findById(req.params.id)
      .populate('itemRequested')
      .populate('requester');
    if (!exchange) return res.status(404).json({ message: 'Exchange not found' });
    if (exchange.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (exchange.status !== 'pending') {
      return res.status(400).json({ message: 'Exchange is no longer pending' });
    }

    if (req.body.status === 'rejected') {
      exchange.status = 'rejected';
      if (exchange.pointsUsed > 0) {
        await User.findByIdAndUpdate(exchange.requester._id, { $inc: { points: exchange.pointsUsed } });
      }
      await exchange.save();
    } else {
      exchange.status = 'accepted';
      await exchange.save();
      await Item.findByIdAndUpdate(exchange.itemRequested._id, { isAvailable: false });
      if (exchange.offeredItem) {
        await Item.findByIdAndUpdate(exchange.offeredItem, { isAvailable: false });
      }
    }

    const populated = await Exchange.findById(exchange._id)
      .populate('itemRequested')
      .populate('owner', 'name email')
      .populate('requester', 'name email')
      .populate('offeredItem');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * PUT /api/exchanges/:id/start
 * Mark exchange as in progress
 */
router.put('/:id/start', protect, async (req, res) => {
  try {
    const exchange = await Exchange.findById(req.params.id);
    if (!exchange) return res.status(404).json({ message: 'Exchange not found' });
    const isOwner = exchange.owner.toString() === req.user.id;
    const isRequester = exchange.requester.toString() === req.user.id;
    if (!isOwner && !isRequester) return res.status(403).json({ message: 'Not authorized' });
    if (exchange.status !== 'accepted') {
      return res.status(400).json({ message: 'Can only start an accepted exchange' });
    }

    exchange.status = 'in_progress';
    await exchange.save();

    const populated = await Exchange.findById(exchange._id)
      .populate('itemRequested')
      .populate('owner', 'name email')
      .populate('requester', 'name email')
      .populate('offeredItem');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * PUT /api/exchanges/:id/complete
 * Complete exchange - swap ownership or finalize points
 */
router.put('/:id/complete', protect, async (req, res) => {
  try {
    const exchange = await Exchange.findById(req.params.id)
      .populate('itemRequested')
      .populate('offeredItem');
    if (!exchange) return res.status(404).json({ message: 'Exchange not found' });
    const isOwner = exchange.owner.toString() === req.user.id;
    const isRequester = exchange.requester.toString() === req.user.id;
    if (!isOwner && !isRequester) return res.status(403).json({ message: 'Not authorized' });
    if (!['accepted', 'in_progress'].includes(exchange.status)) {
      return res.status(400).json({ message: 'Exchange cannot be completed' });
    }

    exchange.status = 'completed';
    await exchange.save();

    if (exchange.type === 'swap' && exchange.offeredItem) {
      const requestedId = exchange.itemRequested._id;
      const offeredId = exchange.offeredItem._id;
      await Item.findByIdAndUpdate(requestedId, { owner: exchange.requester, isAvailable: true });
      await Item.findByIdAndUpdate(offeredId, { owner: exchange.owner, isAvailable: true });
    } else if (exchange.type === 'points') {
      await User.findByIdAndUpdate(exchange.owner, { $inc: { points: exchange.pointsUsed } });
    }

    const populated = await Exchange.findById(exchange._id)
      .populate('itemRequested')
      .populate('owner', 'name email')
      .populate('requester', 'name email')
      .populate('offeredItem');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * PUT /api/exchanges/:id/cancel
 * Cancel exchange
 */
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const exchange = await Exchange.findById(req.params.id);
    if (!exchange) return res.status(404).json({ message: 'Exchange not found' });
    const isOwner = exchange.owner.toString() === req.user.id;
    const isRequester = exchange.requester.toString() === req.user.id;
    if (!isOwner && !isRequester) return res.status(403).json({ message: 'Not authorized' });
    if (!['pending', 'accepted', 'in_progress'].includes(exchange.status)) {
      return res.status(400).json({ message: 'Exchange cannot be cancelled' });
    }

    const prevStatus = exchange.status;
    exchange.status = 'cancelled';
    await exchange.save();

    if (exchange.pointsUsed > 0) {
      await User.findByIdAndUpdate(exchange.requester, { $inc: { points: exchange.pointsUsed } });
    }
    if (['accepted', 'in_progress'].includes(prevStatus)) {
      const reqId = exchange.itemRequested?._id || exchange.itemRequested;
      const offId = exchange.offeredItem?._id || exchange.offeredItem;
      if (reqId) await Item.findByIdAndUpdate(reqId, { isAvailable: true });
      if (offId) await Item.findByIdAndUpdate(offId, { isAvailable: true });
    }

    const populated = await Exchange.findById(exchange._id)
      .populate('itemRequested')
      .populate('owner', 'name email')
      .populate('requester', 'name email')
      .populate('offeredItem');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
export { POINTS_PER_ITEM };

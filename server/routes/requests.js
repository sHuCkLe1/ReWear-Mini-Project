import express from 'express';
import { body, validationResult } from 'express-validator';
import { protect } from '../middleware/auth.js';
import Request from '../models/Request.js';
import Item from '../models/Item.js';

const router = express.Router();

// POST /api/requests
router.post('/', protect, [
  body('item').notEmpty().withMessage('Item is required'),
  body('message').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    const { item: itemId, message } = req.body;
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.owner.toString() === req.user.id) {
      return res.status(400).json({ message: 'Cannot request your own item' });
    }
    const existing = await Request.findOne({ item: itemId, requester: req.user.id, status: 'Pending' });
    if (existing) return res.status(400).json({ message: 'You already have a pending request for this item' });
    const request = await Request.create({
      item: itemId,
      requester: req.user.id,
      message: message || ''
    });
    await request.populate(['item', 'requester']);
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/requests
router.get('/', protect, async (req, res) => {
  try {
    const { type } = req.query;
    let query = {};
    if (type === 'sent') {
      query.requester = req.user.id;
    } else if (type === 'received') {
      const myItems = await Item.find({ owner: req.user.id }).select('_id');
      query.item = { $in: myItems.map(i => i._id) };
    } else {
      query.$or = [
        { requester: req.user.id },
        { item: { $in: (await Item.find({ owner: req.user.id }).select('_id')).map(i => i._id) } }
      ];
    }
    const requests = await Request.find(query)
      .populate({ path: 'item', populate: { path: 'owner', select: 'name _id' } })
      .populate('requester', 'name email')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/requests/:id (accept/reject)
router.put('/:id', protect, [
  body('status').isIn(['Accepted', 'Rejected']).withMessage('Status must be Accepted or Rejected')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    const request = await Request.findById(req.params.id).populate('item');
    if (!request) return res.status(404).json({ message: 'Request not found' });
    const itemId = request.item?._id || request.item;
    const item = await Item.findById(itemId);
    if (item.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this request' });
    }
    request.status = req.body.status;
    await request.save();
    await request.populate(['item', 'requester']);
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

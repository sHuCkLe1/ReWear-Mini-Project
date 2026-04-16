import express from 'express';
import { protect } from '../middleware/auth.js';
import User from '../models/User.js';
import Item from '../models/Item.js';
import Request from '../models/Request.js';

const router = express.Router();

// GET /api/users/profile
router.get('/profile', protect, async (req, res) => {
  try {
    let user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (typeof user.points !== 'number') {
      await User.findByIdAndUpdate(user._id, { $set: { points: 20 } });
      user = await User.findById(req.user.id).select('-password');
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/users/profile/:id (public profile for other users)
router.get('/profile/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('name email');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

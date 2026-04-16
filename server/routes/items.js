import express from 'express';
import fs from 'fs/promises';
import { body, validationResult } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { upload } from '../config/multer.js';
import Item from '../models/Item.js';
import User from '../models/User.js';
import { detectClothing, suggestCategoryFromPredictions } from '../utils/aiDetection.js';

const router = express.Router();

// POST /api/items/analyze - pre-analyze image for category suggestion (bonus)
router.post('/analyze', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image provided' });
    }
    const result = await detectClothing(req.file.path);
    await fs.unlink(req.file.path).catch(() => {});
    const suggestedCategory = result.isClothing
      ? suggestCategoryFromPredictions(result.predictions)
      : null;
    res.json({
      isClothing: result.isClothing,
      predictions: result.predictions,
      suggestedCategory
    });
  } catch (error) {
    if (req.file?.path) await fs.unlink(req.file.path).catch(() => {});
    res.status(500).json({ message: error.message });
  }
});

/**
 * Run AI clothing detection on uploaded image.
 * If not clothing: delete file and throw error.
 */
async function validateClothingImage(file) {
  if (!file?.path) return { predictions: [], suggestedCategory: null };
  const result = await detectClothing(file.path);
  if (result.isClothing === false) {
    await fs.unlink(file.path).catch(() => {});
    throw new Error('Uploaded image is not a valid clothing item. Please upload a photo of clothing (e.g. shirt, jeans, dress).');
  }
  const suggestedCategory = suggestCategoryFromPredictions(result.predictions);
  return { predictions: result.predictions, suggestedCategory };
}

// GET /api/items/my - current user's items (must be before :id)
router.get('/my', protect, async (req, res) => {
  try {
    const items = await Item.find({ owner: req.user.id }).populate('owner', 'name').sort({ createdAt: -1 });
    res.json({ items, total: items.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/items
router.post('/', protect, upload.single('image'), [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('size').trim().notEmpty().withMessage('Size is required'),
  body('condition').notEmpty().withMessage('Condition is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    // AI clothing detection when image is uploaded
    let suggestedCategory = null;
    if (req.file) {
      try {
        const { suggestedCategory: suggested } = await validateClothingImage(req.file);
        suggestedCategory = suggested;
      } catch (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
    }

    const image = req.file ? `/uploads/${req.file.filename}` : '';
    const itemData = { ...req.body, image, owner: req.user.id };
    const item = await Item.create(itemData);
    await User.findByIdAndUpdate(req.user.id, { $inc: { points: 5 } });
    await item.populate('owner', 'name email');

    // Return item with optional suggested category (bonus: frontend can auto-fill)
    res.status(201).json({
      ...item.toObject(),
      ...(suggestedCategory && { detectedCategory: suggestedCategory })
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/items (with search & filter)
router.get('/', async (req, res) => {
  try {
    const { search, category, size, page = 1, limit = 12 } = req.query;
    const query = {};
    if (search) query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
    if (category) query.category = category;
    if (size) query.size = new RegExp(size, 'i');
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [items, total] = await Promise.all([
      Item.find(query).populate('owner', 'name').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Item.countDocuments(query)
    ]);
    res.json({ items, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/items/featured
router.get('/featured', async (req, res) => {
  try {
    const items = await Item.find().populate('owner', 'name').sort({ createdAt: -1 }).limit(6);
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('owner', 'name email');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/items/:id
router.put('/:id', protect, upload.single('image'), async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to edit this item' });
    }

    // AI clothing detection when new image is uploaded
    if (req.file) {
      try {
        await validateClothingImage(req.file);
      } catch (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
    }

    const updates = { ...req.body };
    if (req.file) updates.image = `/uploads/${req.file.filename}`;
    Object.assign(item, updates);
    await item.save();
    await item.populate('owner', 'name email');
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/items/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }
    await item.deleteOne();
    res.json({ message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

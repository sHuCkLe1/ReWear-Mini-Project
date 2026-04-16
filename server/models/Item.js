import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Shirt', 'Pants', 'Dress', 'Jacket', 'Sweater', 'Skirt', 'Shorts', 'Shoes', 'Accessories', 'Other']
  },
  size: {
    type: String,
    required: [true, 'Size is required'],
    trim: true
  },
  condition: {
    type: String,
    required: [true, 'Condition is required'],
    enum: ['Like New', 'Good', 'Fair', 'Worn']
  },
  image: {
    type: String,
    default: ''
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isAvailable: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

itemSchema.index({ title: 'text', description: 'text', category: 'text' });

export default mongoose.model('Item', itemSchema);

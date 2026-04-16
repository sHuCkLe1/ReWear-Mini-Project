import mongoose from 'mongoose';

const exchangeSchema = new mongoose.Schema({
  itemRequested: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  requester: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['swap', 'points'],
    required: true
  },
  offeredItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    default: null
  },
  pointsUsed: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in_progress', 'completed', 'rejected', 'cancelled'],
    default: 'pending'
  },
  message: {
    type: String,
    trim: true,
    default: ''
  }
}, { timestamps: true });

exchangeSchema.index({ itemRequested: 1, requester: 1 });
exchangeSchema.index({ owner: 1, status: 1 });
exchangeSchema.index({ requester: 1, status: 1 });

export default mongoose.model('Exchange', exchangeSchema);

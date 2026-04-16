import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: true
  },
  requester: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected'],
    default: 'Pending'
  },
  message: {
    type: String,
    trim: true,
    default: ''
  }
}, { timestamps: true });

requestSchema.index({ item: 1, requester: 1 });

export default mongoose.model('Request', requestSchema);

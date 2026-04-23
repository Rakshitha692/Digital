const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  tokenNumber: {
    type: Number,
    required: true
  },
  displayToken: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['waiting', 'serving', 'completed'],
    default: 'waiting'
  }
}, {
  timestamps: true
});

// Index for efficient queries
tokenSchema.index({ serviceId: 1, status: 1, createdAt: 1 });

module.exports = mongoose.model('Token', tokenSchema);

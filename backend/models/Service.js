const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Service name is required'],
    unique: true,
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Service code is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  currentTokenNumber: {
    type: Number,
    default: 0
  },
  currentServing: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);

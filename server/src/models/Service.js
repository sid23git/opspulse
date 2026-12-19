const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  environment: {
    type: String,
    enum: ['Production', 'Staging'],
    required: true
  },
  status: {
    type: String,
    enum: ['Operational', 'Degraded', 'Major Outage'],
    default: 'Operational'
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
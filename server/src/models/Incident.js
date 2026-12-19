const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  severity: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    required: true
  },
  status: {
    type: String,
    enum: ['Investigating', 'Identified', 'Monitoring', 'Resolved'],
    default: 'Investigating'
  },
  updates: [
    {
      message: {
        type: String,
        required: true,
        trim: true
      },
      status: {
        type: String,
        enum: ['Investigating', 'Identified', 'Monitoring', 'Resolved']
      },
      createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  resolvedAt: {
    type: Date
  },
  durationMinutes: {
    type: Number
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

// Pre-save hook: when incident is resolved, set resolvedAt and durationMinutes
incidentSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'Resolved') {
    if (!this.resolvedAt) {
      this.resolvedAt = new Date();
    }
    // durationMinutes should be set externally or calculated from createdAt to resolvedAt
  }
  next();
});

module.exports = mongoose.model('Incident', incidentSchema);
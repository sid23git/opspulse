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

incidentSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    if (this.status === 'Resolved') {
      if (!this.resolvedAt) {
        this.resolvedAt = new Date();
      }
      const startedAt = this.createdAt ? new Date(this.createdAt) : new Date();
      const diffMs = this.resolvedAt.getTime() - startedAt.getTime();
      this.durationMinutes = Math.max(1, Math.round(diffMs / 60000));
    } else {
      this.resolvedAt = undefined;
      this.durationMinutes = undefined;
    }
  }
  next();
});

module.exports = mongoose.model('Incident', incidentSchema);

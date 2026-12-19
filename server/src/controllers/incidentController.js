const Incident = require('../models/Incident');
const Service = require('../models/Service');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function recalculateServiceStatus(serviceId) {
  const [openCritical, openHighMedium] = await Promise.all([
    Incident.countDocuments({
      service: serviceId,
      severity: 'Critical',
      status: { $ne: 'Resolved' }
    }),
    Incident.countDocuments({
      service: serviceId,
      severity: { $in: ['High', 'Medium'] },
      status: { $ne: 'Resolved' }
    })
  ]);

  let newStatus = 'Operational';
  if (openCritical > 0) {
    newStatus = 'Major Outage';
  } else if (openHighMedium > 0) {
    newStatus = 'Degraded';
  }

  await Service.findByIdAndUpdate(serviceId, { status: newStatus });
  return newStatus;
}

const incidentController = {
  listIncidents: async (req, res, next) => {
    try {
      const { status, severity, service, search } = req.query;
      const filter = {};

      if (status) filter.status = status;
      if (severity) filter.severity = severity;
      if (service) filter.service = service;
      if (search && search.trim()) {
        const safe = escapeRegex(search.trim());
        filter.$or = [
          { title: { $regex: safe, $options: 'i' } },
          { description: { $regex: safe, $options: 'i' } }
        ];
      }

      const incidents = await Incident.find(filter)
        .populate('service', 'name environment status')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });

      res.json(incidents);
    } catch (err) {
      next(err);
    }
  },

  getIncident: async (req, res, next) => {
    try {
      const incident = await Incident.findById(req.params.id)
        .populate('service', 'name environment status')
        .populate('createdBy', 'name email')
        .populate('updates.createdBy', 'name email');

      if (!incident) {
        return res.status(404).json({ success: false, message: 'Incident not found' });
      }
      res.json(incident);
    } catch (err) {
      next(err);
    }
  },

  createIncident: async (req, res, next) => {
    try {
      const { title, description, service, severity, status } = req.body;

      const existingService = await Service.findById(service);
      if (!existingService) {
        return res.status(404).json({ success: false, message: 'Linked service not found' });
      }

      const initialStatus = status || 'Investigating';
      const incident = await Incident.create({
        title,
        description,
        service,
        severity,
        status: initialStatus,
        createdBy: req.user.id,
        updates: [
          {
            message: `Incident opened (${severity}): ${title}`,
            status: initialStatus,
            createdBy: req.user.id,
            createdAt: new Date()
          }
        ]
      });

      await recalculateServiceStatus(service);
      await incident.populate([
        { path: 'service', select: 'name environment status' },
        { path: 'createdBy', select: 'name email' },
        { path: 'updates.createdBy', select: 'name email' }
      ]);

      res.status(201).json(incident);
    } catch (err) {
      next(err);
    }
  },

  updateIncident: async (req, res, next) => {
    try {
      const incident = await Incident.findById(req.params.id);
      if (!incident) {
        return res.status(404).json({ success: false, message: 'Incident not found' });
      }

      const { title, description, severity, status } = req.body;
      if (title !== undefined) incident.title = title;
      if (description !== undefined) incident.description = description;
      if (severity !== undefined) incident.severity = severity;
      if (status !== undefined) incident.status = status;

      await incident.save();
      await recalculateServiceStatus(incident.service);
      await incident.populate([
        { path: 'service', select: 'name environment status' },
        { path: 'createdBy', select: 'name email' },
        { path: 'updates.createdBy', select: 'name email' }
      ]);

      res.json(incident);
    } catch (err) {
      next(err);
    }
  },

  addIncidentUpdate: async (req, res, next) => {
    try {
      const { message, status } = req.body;
      const incident = await Incident.findById(req.params.id);
      if (!incident) {
        return res.status(404).json({ success: false, message: 'Incident not found' });
      }

      const nextStatus = status || incident.status;
      incident.updates.push({
        message,
        status: nextStatus,
        createdBy: req.user.id,
        createdAt: new Date()
      });

      if (status) {
        incident.status = status;
      }

      await incident.save();
      await recalculateServiceStatus(incident.service);
      await incident.populate([
        { path: 'service', select: 'name environment status' },
        { path: 'createdBy', select: 'name email' },
        { path: 'updates.createdBy', select: 'name email' }
      ]);

      res.json(incident);
    } catch (err) {
      next(err);
    }
  },

  deleteIncident: async (req, res, next) => {
    try {
      const incident = await Incident.findById(req.params.id);
      if (!incident) {
        return res.status(404).json({ success: false, message: 'Incident not found' });
      }

      const serviceId = incident.service;
      await Incident.findByIdAndDelete(req.params.id);
      await recalculateServiceStatus(serviceId);

      res.json({ success: true, message: 'Incident deleted' });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = incidentController;

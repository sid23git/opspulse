const Incident = require('../models/Incident');
const Service = require('../models/Service');

const incidentController = {
  listIncidents: async (req, res) => {
    try {
      const { status, severity, service, search } = req.query;
      let filter = {};

      if (status) filter.status = status;
      if (severity) filter.severity = severity;
      if (service) filter.service = service;
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      const incidents = await Incident.find(filter)
        .populate('service', 'name status')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });

      res.json(incidents);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  getIncident: async (req, res) => {
    try {
      const incident = await Incident.findById(req.params.id)
        .populate('service', 'name status')
        .populate('createdBy', 'name email')
        .populate('updates.createdBy', 'name email');

      if (!incident) {
        return res.status(404).json({ error: 'Incident not found' });
      }
      res.json(incident);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  createIncident: async (req, res) => {
    try {
      const { title, description, service, severity, status, createdBy } = req.body;

      const incident = await Incident.create({
        title,
        description,
        service,
        severity,
        status: status || 'Investigating',
        createdBy
      });

      // Auto-recalculate linked Service status
      await recalculateServiceStatus(service);

      res.status(201).json(incident);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  updateIncident: async (req, res) => {
    try {
      const { title, description, severity, status } = req.body;

      const incident = await Incident.findByIdAndUpdate(
        req.params.id,
{ title, description, severity, status },
        { new: true, runValidators: true }
      );

      if (!incident) {
        return res.status(404).json({ error: 'Incident not found' });
      }

      // Auto-recalculate linked Service status
      await recalculateServiceStatus(incident.service);

      res.json(incident);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  resolveIncident: async (req, res) => {
    try {
      const { resolvedAt, durationMinutes } = req.body;

      const incident = await Incident.findById(req.params.id);
      if (!incident) {
        return res.status(404).json({ error: 'Incident not found' });
      }

      incident.status = 'Resolved';
      if (resolvedAt) incident.resolvedAt = resolvedAt;
      if (durationMinutes) incident.durationMinutes = durationMinutes;

      await incident.save();

      // Auto-recalculate linked Service status
      await recalculateServiceStatus(incident.service);

      res.json(incident);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  addIncidentUpdate: async (req, res) => {
    try {
      const { message, status, createdBy } = req.body;

      const incident = await Incident.findById(req.params.id);
      if (!incident) {
        return res.status(404).json({ error: 'Incident not found' });
      }

      incident.updates.push({ message, status, createdBy, createdAt: new Date() });
      await incident.save();

      res.json(incident);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  deleteIncident: async (req, res) => {
    try {
      const incident = await Incident.findById(req.params.id);
      if (!incident) {
        return res.status(404).json({ error: 'Incident not found' });
      }

      const serviceId = incident.service;
      await Incident.findByIdAndDelete(req.params.id);

      // Auto-recalculate linked Service status after deletion
      await recalculateServiceStatus(serviceId);

      res.json({ message: 'Incident deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

// Helper: recalculate Service status based on open incidents
async function recalculateServiceStatus(serviceId) {
  const openCritical = await Incident.countDocuments({
    service: serviceId,
    severity: 'Critical',
    status: { $ne: 'Resolved' }
  });

  const openHighMedium = await Incident.countDocuments({
    service: serviceId,
    severity: { $in: ['High', 'Medium'] },
    status: { $ne: 'Resolved' }
  });

  let newStatus = 'Operational';
  if (openCritical > 0) {
    newStatus = 'Major Outage';
  } else if (openHighMedium > 0) {
    newStatus = 'Degraded';
  }

  await Service.findByIdAndUpdate(serviceId, { status: newStatus });
}

module.exports = incidentController;
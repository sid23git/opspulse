const Incident = require('../models/Incident');
const Service = require('../models/Service');

const dashboardController = {
  getStats: async (req, res) => {
    try {
      const totalServices = await Service.countDocuments();
      const operationalServices = await Service.countDocuments({ status: 'Operational' });
      const operationalPct = totalServices > 0 ? ((operationalServices / totalServices) * 100).toFixed(1) : 100;

      const activeIncidents = await Incident.countDocuments({ status: { $ne: 'Resolved' } });
      const criticalIncidents = await Incident.countDocuments({ severity: 'Critical', status: { $ne: 'Resolved' } });

      // Average resolution time in minutes
      const resolvedIncidents = await Incident.find({
        status: 'Resolved',
        durationMinutes: { $exists: true, $ne: null }
      }).select('durationMinutes');

      let avgResolutionTime = 0;
      if (resolvedIncidents.length > 0) {
        const total = resolvedIncidents.reduce((sum, inc) => sum + (inc.durationMinutes || 0), 0);
        avgResolutionTime = Math.round(total / resolvedIncidents.length);
      }

      res.json({
        totalServices,
        operationalPct: parseFloat(operationalPct),
        activeIncidents,
        criticalIncidents,
        avgResolutionTime
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = dashboardController;
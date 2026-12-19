const Incident = require('../models/Incident');
const Service = require('../models/Service');

const dashboardController = {
  getStats: async (req, res, next) => {
    try {
      const [
        totalServices,
        operationalServices,
        degradedServices,
        majorOutageServices,
        totalIncidents,
        activeIncidents,
        criticalIncidents,
        resolvedIncidents,
        avgResult
      ] = await Promise.all([
        Service.countDocuments(),
        Service.countDocuments({ status: 'Operational' }),
        Service.countDocuments({ status: 'Degraded' }),
        Service.countDocuments({ status: 'Major Outage' }),
        Incident.countDocuments(),
        Incident.countDocuments({ status: { $ne: 'Resolved' } }),
        Incident.countDocuments({ severity: 'Critical', status: { $ne: 'Resolved' } }),
        Incident.countDocuments({ status: 'Resolved' }),
        Incident.aggregate([
          { $match: { status: 'Resolved', durationMinutes: { $ne: null } } },
          { $group: { _id: null, avgDuration: { $avg: '$durationMinutes' } } }
        ])
      ]);

      const operationalPct = totalServices > 0
        ? parseFloat(((operationalServices / totalServices) * 100).toFixed(1))
        : 100;

      const avgResolutionTime = avgResult.length > 0
        ? Math.round(avgResult[0].avgDuration)
        : 0;

      res.json({
        totalServices,
        operationalServices,
        degradedServices,
        majorOutageServices,
        operationalPct,
        totalIncidents,
        activeIncidents,
        criticalIncidents,
        resolvedIncidents,
        avgResolutionTime
      });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = dashboardController;

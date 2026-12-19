const Service = require('../models/Service');
const Incident = require('../models/Incident');

const serviceController = {
  listServices: async (req, res, next) => {
    try {
      const services = await Service.find()
        .populate('owner', 'name email')
        .sort({ name: 1 });
      res.json(services);
    } catch (err) {
      next(err);
    }
  },

  createService: async (req, res, next) => {
    try {
      const { name, description, environment } = req.body;
      const service = await Service.create({
        name,
        description,
        environment,
        owner: req.user.id
      });
      await service.populate('owner', 'name email');
      res.status(201).json(service);
    } catch (err) {
      next(err);
    }
  },

  updateService: async (req, res, next) => {
    try {
      const service = await Service.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      ).populate('owner', 'name email');

      if (!service) {
        return res.status(404).json({ success: false, message: 'Service not found' });
      }
      res.json(service);
    } catch (err) {
      next(err);
    }
  },

  deleteService: async (req, res, next) => {
    try {
      const service = await Service.findByIdAndDelete(req.params.id);
      if (!service) {
        return res.status(404).json({ success: false, message: 'Service not found' });
      }
      await Incident.deleteMany({ service: service._id });
      res.json({ success: true, message: 'Service and linked incidents deleted' });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = serviceController;

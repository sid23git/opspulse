const Service = require('../models/Service');

const serviceController = {
  listServices: async (req, res) => {
    try {
      const services = await Service.find().sort({ name: 1 });
      res.json(services);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  createService: async (req, res) => {
    try {
      const service = await Service.create(req.body);
      res.status(201).json(service);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  updateService: async (req, res) => {
    try {
      const service = await Service.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      if (!service) {
        return res.status(404).json({ error: 'Service not found' });
      }
      res.json(service);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  deleteService: async (req, res) => {
    try {
      const service = await Service.findByIdAndDelete(req.params.id);
      if (!service) {
        return res.status(404).json({ error: 'Service not found' });
      }
      res.json({ message: 'Service deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};

module.exports = serviceController;
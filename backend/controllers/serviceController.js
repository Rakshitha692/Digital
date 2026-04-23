const Service = require('../models/Service');

// Get all services
exports.getServices = async (req, res, next) => {
  try {
    const services = await Service.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: services.length,
      services
    });
  } catch (error) {
    next(error);
  }
};

// Get single service
exports.getService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    res.status(200).json({
      success: true,
      service
    });
  } catch (error) {
    next(error);
  }
};

// Create service (admin only)
exports.createService = async (req, res, next) => {
  try {
    const service = await Service.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      service
    });
  } catch (error) {
    next(error);
  }
};

// Initialize default services
exports.initializeServices = async (req, res, next) => {
  try {
    const defaultServices = [
      { name: 'Banking', code: 'B', currentTokenNumber: 0, currentServing: 0 },
      { name: 'Hospital', code: 'H', currentTokenNumber: 0, currentServing: 0 },
      { name: 'Support', code: 'S', currentTokenNumber: 0, currentServing: 0 }
    ];

    const services = await Service.insertMany(defaultServices);

    res.status(201).json({
      success: true,
      message: 'Default services initialized',
      services
    });
  } catch (error) {
    next(error);
  }
};

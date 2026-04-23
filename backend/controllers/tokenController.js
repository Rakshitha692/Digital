const Token = require('../models/Token');
const Service = require('../models/Service');

// Generate token
exports.generateToken = async (req, res, next) => {
  try {
    const { serviceId } = req.body;
    const userId = req.user.id;

    // Find service
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    // Check if user already has a waiting token for this service
    const existingToken = await Token.findOne({
      userId,
      serviceId,
      status: { $in: ['waiting', 'serving'] }
    });

    if (existingToken) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active token for this service',
        token: existingToken
      });
    }

    // Increment token number
    service.currentTokenNumber += 1;
    await service.save();

    // Generate token
    const tokenNumber = service.currentTokenNumber;
    const displayToken = `${service.code}${tokenNumber}`;

    const token = await Token.create({
      userId,
      serviceId,
      tokenNumber,
      displayToken,
      status: 'waiting'
    });

    // Populate service details
    await token.populate('serviceId');

    res.status(201).json({
      success: true,
      message: 'Token generated successfully',
      token
    });
  } catch (error) {
    next(error);
  }
};

// Get user's tokens
exports.getMyTokens = async (req, res, next) => {
  try {
    const tokens = await Token.find({ userId: req.user.id })
      .populate('serviceId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tokens.length,
      tokens
    });
  } catch (error) {
    next(error);
  }
};

// Get token position
exports.getTokenPosition = async (req, res, next) => {
  try {
    const token = await Token.findById(req.params.id).populate('serviceId');

    if (!token) {
      return res.status(404).json({
        success: false,
        message: 'Token not found'
      });
    }

    // Check if user owns this token
    if (token.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this token'
      });
    }

    // Calculate position
    const position = await Token.countDocuments({
      serviceId: token.serviceId._id,
      status: 'waiting',
      createdAt: { $lt: token.createdAt }
    });

    // Get current serving token
    const currentServing = await Token.findOne({
      serviceId: token.serviceId._id,
      status: 'serving'
    }).sort({ createdAt: 1 });

    // Calculate estimated wait time (5 minutes per person)
    const estimatedWaitTime = position * 5;

    res.status(200).json({
      success: true,
      token: {
        id: token._id,
        displayToken: token.displayToken,
        status: token.status,
        service: token.serviceId.name
      },
      position: position + 1,
      peopleAhead: position,
      currentServing: currentServing ? currentServing.displayToken : 'None',
      estimatedWaitTime
    });
  } catch (error) {
    next(error);
  }
};

// Get token by ID
exports.getTokenById = async (req, res, next) => {
  try {
    const token = await Token.findById(req.params.id).populate('serviceId');

    if (!token) {
      return res.status(404).json({
        success: false,
        message: 'Token not found'
      });
    }

    // Check if user owns this token
    if (token.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this token'
      });
    }

    res.status(200).json({
      success: true,
      token
    });
  } catch (error) {
    next(error);
  }
};

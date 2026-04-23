const Token = require('../models/Token');
const Service = require('../models/Service');

// Get queue for a service
exports.getQueue = async (req, res, next) => {
  try {
    const { serviceId } = req.params;

    // Get all waiting tokens for this service
    const waitingTokens = await Token.find({
      serviceId,
      status: 'waiting'
    })
      .populate('userId', 'name email')
      .sort({ createdAt: 1 });

    // Get current serving token
    const servingToken = await Token.findOne({
      serviceId,
      status: 'serving'
    })
      .populate('userId', 'name email');

    // Get service details
    const service = await Service.findById(serviceId);

    res.status(200).json({
      success: true,
      service,
      waitingTokens,
      servingToken,
      queueLength: waitingTokens.length
    });
  } catch (error) {
    next(error);
  }
};

// Call next token
exports.callNextToken = async (req, res, next, io) => {
  try {
    const { serviceId } = req.params;

    // Find service
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    // Move current serving token to completed
    const currentServing = await Token.findOne({
      serviceId,
      status: 'serving'
    });

    if (currentServing) {
      currentServing.status = 'completed';
      await currentServing.save();
    }

    // Get next waiting token
    const nextToken = await Token.findOne({
      serviceId,
      status: 'waiting'
    }).sort({ createdAt: 1 });

    if (!nextToken) {
      // No tokens in queue
      service.currentServing = 0;
      await service.save();

      return res.status(200).json({
        success: true,
        message: 'No tokens in queue',
        service
      });
    }

    // Move next token to serving
    nextToken.status = 'serving';
    await nextToken.save();

    // Update service current serving
    service.currentServing = nextToken.tokenNumber;
    await service.save();

    // Populate user details
    await nextToken.populate('userId', 'name email');

    // Emit socket event
    if (io) {
      io.emit('queueUpdated', {
        serviceId,
        token: nextToken,
        currentServing: nextToken.displayToken
      });

      io.emit('tokenCalled', {
        serviceId,
        token: nextToken
      });
    }

    res.status(200).json({
      success: true,
      message: 'Next token called successfully',
      token: nextToken,
      service
    });
  } catch (error) {
    next(error);
  }
};

// Complete token
exports.completeToken = async (req, res, next, io) => {
  try {
    const { tokenId } = req.params;

    // Find token
    const token = await Token.findById(tokenId).populate('serviceId');

    if (!token) {
      return res.status(404).json({
        success: false,
        message: 'Token not found'
      });
    }

    // Update token status
    token.status = 'completed';
    await token.save();

    // Emit socket event
    if (io) {
      io.emit('queueUpdated', {
        serviceId: token.serviceId._id,
        tokenId: token._id,
        status: 'completed'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Token completed successfully',
      token
    });
  } catch (error) {
    next(error);
  }
};

// Get all queues (admin dashboard)
exports.getAllQueues = async (req, res, next) => {
  try {
    const services = await Service.find();

    const queues = await Promise.all(
      services.map(async (service) => {
        const waitingTokens = await Token.find({
          serviceId: service._id,
          status: 'waiting'
        }).sort({ createdAt: 1 });

        const servingToken = await Token.findOne({
          serviceId: service._id,
          status: 'serving'
        });

        return {
          service,
          waitingCount: waitingTokens.length,
          servingToken,
          currentServing: service.currentServing
        };
      })
    );

    res.status(200).json({
      success: true,
      queues
    });
  } catch (error) {
    next(error);
  }
};

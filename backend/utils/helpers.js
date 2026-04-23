// Calculate estimated wait time based on position
exports.calculateWaitTime = (position) => {
  // 5 minutes per person in queue
  return position * 5;
};

// Format time in minutes to readable format
exports.formatTime = (minutes) => {
  if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  } else {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours} hour${hours !== 1 ? 's' : ''}${mins > 0 ? ` ${mins} minute${mins !== 1 ? 's' : ''}` : ''}`;
  }
};

// Get status badge color
exports.getStatusColor = (status) => {
  switch (status) {
    case 'waiting':
      return 'bg-yellow-500';
    case 'serving':
      return 'bg-green-500';
    case 'completed':
      return 'bg-gray-500';
    default:
      return 'bg-gray-500';
  }
};

// Get status text
exports.getStatusText = (status) => {
  switch (status) {
    case 'waiting':
      return 'Waiting';
    case 'serving':
      return 'Serving';
    case 'completed':
      return 'Completed';
    default:
      return 'Unknown';
  }
};

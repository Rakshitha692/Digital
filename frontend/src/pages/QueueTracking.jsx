import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { tokenAPI } from '../services/api';
import io from 'socket.io-client';
import Navbar from '../components/Navbar';

const QueueTracking = () => {
  const { id } = useParams();
  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    fetchQueueData();
    setupSocket();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [id]);

  const fetchQueueData = async () => {
    try {
      const response = await tokenAPI.getTokenPosition(id);
      setQueueData(response.data);
    } catch (error) {
      console.error('Error fetching queue data:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupSocket = () => {
    const socketInstance = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');

    socketInstance.on('queueUpdated', (data) => {
      fetchQueueData();
    });

    socketInstance.on('tokenCalled', (data) => {
      fetchQueueData();
    });

    setSocket(socketInstance);
  };

  const formatTime = (minutes) => {
    if (minutes < 60) {
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    } else {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours} hour${hours !== 1 ? 's' : ''}${mins > 0 ? ` ${mins} minute${mins !== 1 ? 's' : ''}` : ''}`;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <div className="bg-white p-8 rounded-xl shadow-lg text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading queue information...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!queueData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <div className="bg-white p-8 rounded-xl shadow-lg text-center">
            <p className="text-gray-600 mb-4">Queue information not found</p>
            <Link
              to="/dashboard"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center">
            Queue Tracking
          </h1>
          <p className="text-gray-600 text-center mb-8">
            Real-time updates enabled
          </p>

          <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
            <div className="text-center mb-8">
              <p className="text-gray-500 mb-2">Your Token</p>
              <h2 className="text-5xl font-bold text-blue-600 mb-2">
                {queueData.token.displayToken}
              </h2>
              <span
                className={`inline-block px-4 py-2 rounded-full text-white text-lg font-semibold ${
                  queueData.token.status === 'serving'
                    ? 'bg-green-500'
                    : queueData.token.status === 'completed'
                    ? 'bg-gray-500'
                    : 'bg-yellow-500'
                }`}
              >
                {queueData.token.status.charAt(0).toUpperCase() +
                  queueData.token.status.slice(1)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="bg-blue-50 p-6 rounded-lg text-center">
                <p className="text-gray-500 mb-2">Now Serving</p>
                <p className="text-3xl font-bold text-gray-800">
                  {queueData.currentServing}
                </p>
              </div>

              <div className="bg-green-50 p-6 rounded-lg text-center">
                <p className="text-gray-500 mb-2">Your Position</p>
                <p className="text-3xl font-bold text-gray-800">
                  #{queueData.position}
                </p>
              </div>

              <div className="bg-yellow-50 p-6 rounded-lg text-center">
                <p className="text-gray-500 mb-2">People Ahead</p>
                <p className="text-3xl font-bold text-gray-800">
                  {queueData.peopleAhead}
                </p>
              </div>

              <div className="bg-purple-50 p-6 rounded-lg text-center">
                <p className="text-gray-500 mb-2">Estimated Wait</p>
                <p className="text-3xl font-bold text-gray-800">
                  {formatTime(queueData.estimatedWaitTime)}
                </p>
              </div>
            </div>

            {queueData.token.status === 'serving' && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg text-center">
                <p className="font-semibold">🎉 It's your turn! Please proceed to the counter.</p>
              </div>
            )}

            {queueData.token.status === 'completed' && (
              <div className="bg-gray-100 border border-gray-400 text-gray-700 px-4 py-3 rounded-lg text-center">
                <p className="font-semibold">Your token has been completed. Thank you!</p>
              </div>
            )}
          </div>

          <div className="flex gap-4">
            <button
              onClick={fetchQueueData}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Refresh
            </button>
            <Link
              to="/dashboard"
              className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors text-center"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QueueTracking;

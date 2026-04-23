import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminAPI, servicesAPI } from '../services/api';
import io from 'socket.io-client';
import Navbar from '../components/Navbar';

const AdminPanel = () => {
  const { user } = useAuth();
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (user?.role !== 'admin') {
      return;
    }
    fetchAllQueues();
    setupSocket();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [user]);

  const fetchAllQueues = async () => {
    try {
      const response = await adminAPI.getAllQueues();
      setQueues(response.data.queues);
    } catch (error) {
      console.error('Error fetching queues:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupSocket = () => {
    const socketInstance = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');

    socketInstance.on('queueUpdated', (data) => {
      fetchAllQueues();
    });

    socketInstance.on('tokenCalled', (data) => {
      fetchAllQueues();
    });

    setSocket(socketInstance);
  };

  const handleCallNext = async (serviceId) => {
    try {
      await adminAPI.callNextToken(serviceId);
      fetchAllQueues();
    } catch (error) {
      console.error('Error calling next token:', error);
      alert(error.response?.data?.message || 'Failed to call next token');
    }
  };

  const handleComplete = async (tokenId) => {
    try {
      await adminAPI.completeToken(tokenId);
      fetchAllQueues();
    } catch (error) {
      console.error('Error completing token:', error);
      alert(error.response?.data?.message || 'Failed to complete token');
    }
  };

  const initializeServices = async () => {
    try {
      await servicesAPI.getServices();
      await servicesAPI.initializeServices();
      alert('Services initialized successfully');
      fetchAllQueues();
    } catch (error) {
      console.error('Error initializing services:', error);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <div className="bg-white p-8 rounded-xl shadow-lg text-center">
            <p className="text-gray-600 mb-4">Access denied. Admin only.</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <div className="bg-white p-8 rounded-xl shadow-lg text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading queues...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Panel</h1>
            <p className="text-gray-600">Manage all queues</p>
          </div>
          <button
            onClick={initializeServices}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
          >
            Initialize Services
          </button>
        </div>

        <div className="grid gap-6">
          {queues.map((queue) => (
            <div key={queue.service._id} className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {queue.service.name}
                  </h2>
                  <p className="text-gray-600">Code: {queue.service.code}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-500 text-sm">Current Serving</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {queue.currentServing ? queue.service.code + queue.currentServing : '-'}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-gray-500 mb-2">Waiting Queue</p>
                {queue.waitingCount === 0 ? (
                  <p className="text-gray-600">No tokens in queue</p>
                ) : (
                  <p className="text-xl font-semibold text-gray-800">
                    {queue.waitingCount} token(s) waiting
                  </p>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => handleCallNext(queue.service._id)}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Call Next Token
                </button>
                {queue.servingToken && (
                  <button
                    onClick={() => handleComplete(queue.servingToken._id)}
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                  >
                    Complete Current
                  </button>
                )}
              </div>

              {queue.servingToken && (
                <div className="mt-4 bg-green-50 p-4 rounded-lg">
                  <p className="text-gray-500 text-sm">Currently Serving</p>
                  <p className="text-xl font-bold text-gray-800">
                    {queue.servingToken.displayToken}
                  </p>
                  <p className="text-gray-600">
                    Customer: {queue.servingToken.userId.name}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;

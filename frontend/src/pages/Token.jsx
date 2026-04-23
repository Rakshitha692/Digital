import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { tokenAPI } from '../services/api';
import Navbar from '../components/Navbar';

const Token = () => {
  const { id } = useParams();
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchToken();
  }, [id]);

  const fetchToken = async () => {
    try {
      const response = await tokenAPI.getTokenById(id);
      setToken(response.data.token);
    } catch (error) {
      console.error('Error fetching token:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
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

  const getStatusText = (status) => {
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <div className="bg-white p-8 rounded-xl shadow-lg text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading token...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <div className="bg-white p-8 rounded-xl shadow-lg text-center">
            <p className="text-gray-600 mb-4">Token not found</p>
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
      
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-blue-600 p-8 text-center">
              <p className="text-white/80 mb-2">Your Token</p>
              <h1 className="text-6xl font-bold text-white mb-4">
                {token.displayToken}
              </h1>
              <span
                className={`inline-block px-4 py-2 rounded-full text-white text-lg font-semibold ${getStatusColor(
                  token.status
                )}`}
              >
                {getStatusText(token.status)}
              </span>
            </div>

            <div className="p-8">
              <div className="mb-6">
                <p className="text-gray-500 mb-1">Service</p>
                <p className="text-2xl font-bold text-gray-800">
                  {token.serviceId.name}
                </p>
              </div>

              <div className="mb-6">
                <p className="text-gray-500 mb-1">Token Number</p>
                <p className="text-2xl font-bold text-gray-800">
                  #{token.tokenNumber}
                </p>
              </div>

              <div className="mb-6">
                <p className="text-gray-500 mb-1">Issued At</p>
                <p className="text-gray-800">
                  {new Date(token.createdAt).toLocaleString()}
                </p>
              </div>

              {token.status !== 'completed' && (
                <Link
                  to={`/queue/${token._id}`}
                  className="block w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-center"
                >
                  Track Queue Position
                </Link>
              )}

              <Link
                to="/dashboard"
                className="block w-full mt-4 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors text-center"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Token;

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tokenAPI } from '../services/api';
import Navbar from '../components/Navbar';

const Dashboard = () => {
  const { user } = useAuth();
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTokens();
  }, []);

  const fetchTokens = async () => {
    try {
      const response = await tokenAPI.getMyTokens();
      setTokens(response.data.tokens);
    } catch (error) {
      console.error('Error fetching tokens:', error);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Welcome, {user?.name}!
          </h1>
          <p className="text-gray-600">Manage your queue tokens</p>
        </div>

        {user?.role === 'admin' && (
          <Link
            to="/admin"
            className="inline-block bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors mb-6"
          >
            Admin Panel
          </Link>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Link
            to="/services"
            className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
          >
            <div className="text-4xl mb-4">🎫</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Get New Token
            </h3>
            <p className="text-gray-600">Select a service and generate your token</p>
          </Link>

          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Active Tokens
            </h3>
            <p className="text-gray-600">
              {tokens.filter(t => t.status !== 'completed').length} active token(s)
            </p>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Tokens</h2>

        {loading ? (
          <div className="bg-white p-8 rounded-xl shadow-lg text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading tokens...</p>
          </div>
        ) : tokens.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow-lg text-center">
            <p className="text-gray-600 mb-4">You don't have any tokens yet.</p>
            <Link
              to="/services"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Get Your First Token
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {tokens.map((token) => (
              <div
                key={token._id}
                className="bg-white p-6 rounded-xl shadow-lg flex justify-between items-center"
              >
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    {token.displayToken}
                  </h3>
                  <p className="text-gray-600">{token.serviceId.name}</p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-white text-sm font-semibold ${getStatusColor(
                      token.status
                    )}`}
                  >
                    {getStatusText(token.status)}
                  </span>
                  {token.status !== 'completed' && (
                    <Link
                      to={`/queue/${token._id}`}
                      className="block mt-2 text-blue-600 font-semibold hover:underline"
                    >
                      Track Queue
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

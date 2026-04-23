import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { servicesAPI, tokenAPI } from '../services/api';
import Navbar from '../components/Navbar';

const ServiceSelection = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await servicesAPI.getServices();
      setServices(response.data.services);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateToken = async (serviceId) => {
    setGenerating(serviceId);
    try {
      const response = await tokenAPI.generateToken({ serviceId });
      navigate(`/token/${response.data.token._id}`);
    } catch (error) {
      console.error('Error generating token:', error);
      alert(error.response?.data?.message || 'Failed to generate token');
      setGenerating(null);
    }
  };

  const getServiceIcon = (name) => {
    switch (name) {
      case 'Banking':
        return '🏦';
      case 'Hospital':
        return '🏥';
      case 'Support':
        return '💬';
      default:
        return '🎫';
    }
  };

  const getServiceColor = (name) => {
    switch (name) {
      case 'Banking':
        return 'from-blue-500 to-blue-600';
      case 'Hospital':
        return 'from-red-500 to-red-600';
      case 'Support':
        return 'from-green-500 to-green-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Select a Service
          </h1>
          <p className="text-gray-600">Choose the service you need</p>
        </div>

        {loading ? (
          <div className="bg-white p-8 rounded-xl shadow-lg text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading services...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {services.map((service) => (
              <div
                key={service._id}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                <div
                  className={`bg-gradient-to-r ${getServiceColor(
                    service.name
                  )} p-8 text-center`}
                >
                  <div className="text-6xl mb-4">{getServiceIcon(service.name)}</div>
                  <h3 className="text-2xl font-bold text-white">{service.name}</h3>
                  <p className="text-white/80 mt-2">Code: {service.code}</p>
                </div>
                <div className="p-6">
                  <div className="flex justify-between mb-4">
                    <div className="text-center">
                      <p className="text-gray-500 text-sm">Current Token</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {service.currentTokenNumber}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-500 text-sm">Now Serving</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {service.currentServing || '-'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleGenerateToken(service._id)}
                    disabled={generating === service._id}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {generating === service._id ? 'Generating...' : 'Get Token'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceSelection;

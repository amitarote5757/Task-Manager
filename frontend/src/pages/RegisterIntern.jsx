import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from '../api/axios';

const RegisterIntern = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedQlId, setSelectedQlId] = useState('');
  const [availableQls, setAvailableQls] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingQls, setLoadingQls] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAvailableQls();
  }, []);

  const fetchAvailableQls = async () => {
    try {
      const response = await axios.get('/public/available-qls');
      setAvailableQls(response.data.qls);
    } catch (err) {
      console.error('Error fetching QLs:', err);
      setError('Failed to load available Quality Leads. Please try again later.');
    } finally {
      setLoadingQls(false);
    }
  };

  const validateEmail = (email) => {
    const etharaEmailRegex = /@ethara\.ai$/i;
    return etharaEmailRegex.test(email);
  };

  const validatePassword = (password) => {
    return password.length >= 8 && /\d/.test(password);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateEmail(email)) {
      setError('Only @ethara.ai email addresses are allowed.');
      return;
    }

    if (!validatePassword(password)) {
      setError('Password must be at least 8 characters and contain at least one number');
      return;
    }

    if (!selectedQlId) {
      setError('Please select a Quality Lead (QL) to join their team');
      return;
    }

    setLoading(true);

    try {
      await axios.post('/auth/register-intern', { 
        name, 
        email, 
        password, 
        qlId: selectedQlId 
      });
      alert('Registration successful! Your account is pending approval from your selected QL. You will be notified once approved.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-yellow-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Ethara.ai</h1>
          <p className="text-gray-600 mt-2">Register as Intern</p>
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-800">
              ℹ️ Your account will be pending until approved by your selected Quality Lead
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="John Doe"
              required
            />
          </div>

          <div>
            <label htmlFor="ql" className="block text-sm font-medium text-gray-700">
              Select Quality Lead (QL)
            </label>
            {loadingQls ? (
              <div className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500">
                Loading available Quality Leads...
              </div>
            ) : availableQls.length === 0 ? (
              <div className="mt-1 block w-full px-3 py-2 border border-red-300 rounded-md bg-red-50 text-red-700">
                No Quality Leads available. Please contact admin.
              </div>
            ) : (
              <select
                id="ql"
                value={selectedQlId}
                onChange={(e) => setSelectedQlId(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                required
              >
                <option value="">-- Choose a QL --</option>
                {availableQls.map((ql) => (
                  <option key={ql.id} value={ql.id}>
                    {ql.name} - {ql.teamName}
                  </option>
                ))}
              </select>
            )}
            <p className="mt-1 text-xs text-gray-500">
              You will join the selected QL's team after approval
            </p>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="your.name@ethara.ai"
              required
            />
            <p className="mt-1 text-xs text-gray-500">Must be an @ethara.ai email address</p>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="••••••••"
              required
            />
            <p className="mt-1 text-xs text-gray-500">At least 8 characters with one number</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || loadingQls || availableQls.length === 0}
            className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50"
          >
            {loading ? 'Registering...' : 'Register as Intern'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterIntern;

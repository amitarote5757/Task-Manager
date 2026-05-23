import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('INTERN');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validateEmail = (email) => {
    const etharaEmailRegex = /@ethara\.ai$/i;
    return etharaEmailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Frontend validation
    if (!validateEmail(email)) {
      setError('Only @ethara.ai email addresses are allowed.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await login(email, password);
      
      // Verify the user's actual role matches the selected role
      const actualRole = response.user.role;
      
      if (actualRole !== selectedRole) {
        setError(`Invalid credentials. You are not authorized to login as ${selectedRole}.`);
        setLoading(false);
        return;
      }
      
      // Navigate based on role
      if (actualRole === 'ADMIN') {
        navigate('/admin');
      } else if (actualRole === 'HR') {
        navigate('/hr');
      } else if (actualRole === 'QL') {
        navigate('/ql');
      } else if (actualRole === 'INTERN') {
        navigate('/intern');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { value: 'ADMIN', label: 'Admin', color: 'purple' },
    { value: 'HR', label: 'HR', color: 'blue' },
    { value: 'QL', label: 'QL', color: 'green' },
    { value: 'INTERN', label: 'Intern', color: 'yellow' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Ethara.ai</h1>
          <p className="text-gray-600 mt-2">Task Tracker System</p>
        </div>

        {/* Role Selection Tabs */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">Login as</label>
          <div className="grid grid-cols-4 gap-2">
            {roles.map((role) => (
              <button
                key={role.value}
                type="button"
                onClick={() => setSelectedRole(role.value)}
                className={`py-2 px-3 rounded-md text-sm font-medium transition-all ${
                  selectedRole === role.value
                    ? role.value === 'ADMIN'
                      ? 'bg-purple-600 text-white'
                      : role.value === 'HR'
                      ? 'bg-blue-600 text-white'
                      : role.value === 'QL'
                      ? 'bg-green-600 text-white'
                      : 'bg-yellow-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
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
            {selectedRole !== 'ADMIN' && (
              <div className="mt-1 text-right">
                <Link to="/forgot-password" className="text-xs text-primary-600 hover:text-primary-700">
                  Forgot password?
                </Link>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 text-center">
          {selectedRole !== 'ADMIN' ? (
            <>
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link 
                  to={`/register-${selectedRole.toLowerCase()}`}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  Register as {roles.find(r => r.value === selectedRole)?.label}
                </Link>
              </p>
              {selectedRole === 'HR' || selectedRole === 'QL' ? (
                <p className="text-xs text-gray-500 mt-2">
                  Note: {selectedRole} accounts require admin approval
                </p>
              ) : null}
              {selectedRole === 'INTERN' && (
                <p className="text-xs text-gray-500 mt-2">
                  Note: Intern accounts require QL approval
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-gray-500">
              Admin accounts are created by system administrators only
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;

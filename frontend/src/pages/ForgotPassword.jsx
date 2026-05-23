import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../api/axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateEmail = (email) => {
    const etharaEmailRegex = /@ethara\.ai$/i;
    return etharaEmailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!validateEmail(email)) {
      setError('Only @ethara.ai email addresses are allowed.');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('/password-reset/request-reset', { email });
      setSuccess(true);
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send reset code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Forgot Password</h1>
          <p className="text-gray-600 mt-2">Enter your email to receive a reset code</p>
        </div>

        {success ? (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
              <p className="font-medium">✅ Reset code sent!</p>
              <p className="text-sm mt-1">
                A 6-digit reset code has been sent to your email address. Please check your inbox and use the code to reset your password.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-md text-sm">
              <p className="font-medium">📧 Check your email</p>
              <ul className="mt-2 ml-4 list-disc space-y-1">
                <li>The code expires in 15 minutes</li>
                <li>Check your spam folder if you don't see it</li>
                <li>The code is 6 digits long</li>
              </ul>
            </div>

            <Link
              to="/reset-password"
              className="block w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-md text-center transition-colors"
            >
              Enter Reset Code
            </Link>

            <div className="text-center">
              <button
                onClick={() => setSuccess(false)}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                Send another code
              </button>
            </div>
          </div>
        ) : (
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
              <p className="mt-1 text-xs text-gray-500">Must be an @ethara.ai email address</p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-md text-sm">
              <p className="font-medium">ℹ️ Note</p>
              <p className="mt-1">
                Password reset is only available for HR, QL, and Intern accounts. Admin accounts must contact the system administrator.
              </p>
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
              {loading ? 'Sending...' : 'Send Reset Code'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link to="/login" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
            ← Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

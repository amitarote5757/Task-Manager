import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import { formatISTTime } from '../utils/formatIST';

const PendingInterns = () => {
  const [pendingInterns, setPendingInterns] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingInterns = async () => {
    try {
      const response = await axios.get('/approvals/pending-interns');
      setPendingInterns(response.data.pendingInterns);
    } catch (error) {
      console.error('Error fetching pending interns:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingInterns();
  }, []);

  const handleApprove = async (internId) => {
    try {
      await axios.post(`/approvals/approve-intern/${internId}`);
      alert('Intern approved successfully');
      await fetchPendingInterns();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to approve intern');
    }
  };

  const handleReject = async (internId) => {
    if (!confirm('Are you sure you want to reject this intern registration?')) return;

    try {
      await axios.post(`/approvals/reject-intern/${internId}`);
      alert('Intern registration rejected');
      await fetchPendingInterns();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to reject intern');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Pending Intern Approvals</h2>
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow mb-8">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">
          Pending Intern Approvals
          {pendingInterns.length > 0 && (
            <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
              {pendingInterns.length}
            </span>
          )}
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Interns requesting to join your team
        </p>
      </div>
      
      {pendingInterns.length === 0 ? (
        <div className="px-6 py-8 text-center text-gray-500">
          No pending intern approvals
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Requested On</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {pendingInterns.map((intern) => (
                <tr key={intern.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {intern.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {intern.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatISTTime(intern.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <button
                      onClick={() => handleApprove(intern.id)}
                      className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(intern.id)}
                      className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PendingInterns;

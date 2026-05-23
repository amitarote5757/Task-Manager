import React from 'react';

const RoleBadge = ({ role }) => {
  const colors = {
    ADMIN: 'bg-purple-100 text-purple-800',
    HR: 'bg-blue-100 text-blue-800',
    QL: 'bg-green-100 text-green-800',
    INTERN: 'bg-yellow-100 text-yellow-800',
  };

  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[role] || 'bg-gray-100 text-gray-800'}`}>
      {role}
    </span>
  );
};

export default RoleBadge;

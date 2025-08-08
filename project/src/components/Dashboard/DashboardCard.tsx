import React from 'react';

interface Props {
  title: string;
  value: string | number;
}

const DashboardCard: React.FC<Props> = ({ title, value }) => {
  return (
    <div className="bg-gradient-to-br from-blue-100 to-white shadow rounded-xl p-6 text-center">
      <h3 className="text-lg font-semibold text-gray-600">{title}</h3>
      <p className="text-2xl font-bold text-blue-800 mt-2">{value}</p>
    </div>
  );
};

export default DashboardCard;

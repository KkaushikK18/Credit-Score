import React, { useEffect, useState } from 'react';
import DashboardCard from './DashboardCard';

const Dashboard: React.FC = () => {
  const [creditScore, setCreditScore] = useState<string>("N/A");
  const [riskLevel, setRiskLevel] = useState<string>("N/A");
  const [monthlyIncome, setMonthlyIncome] = useState<string>("N/A");

  useEffect(() => {
    // ✅ Load from localStorage
    const storedScore = localStorage.getItem("credit_score");
    const storedRisk = localStorage.getItem("risk_level");
    const storedUserData = localStorage.getItem("user_data");

    if (storedScore) setCreditScore(storedScore);
    if (storedRisk) setRiskLevel(storedRisk);

    if (storedUserData) {
      try {
        const user = JSON.parse(storedUserData);
        if (user.MonthlyIncome) {
          setMonthlyIncome(`₹${user.MonthlyIncome}`);
        }
      } catch (err) {
        console.error("Error parsing user data from localStorage:", err);
      }
    }
  }, []);

  return (
    <div className="p-6 bg-white min-h-screen">
      <h2 className="text-2xl font-bold mb-6 text-center text-slate-700">User Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <DashboardCard title="Credit Score" value={creditScore} />
        <DashboardCard title="Risk Level" value={riskLevel} />
        <DashboardCard title="Previous Applications" value="3" />
        <DashboardCard title="Approval Rate" value="67%" />
        <DashboardCard title="Active Coaching Plans" value="1" />
        <DashboardCard title="Monthly Income" value={monthlyIncome} />
      </div>
    </div>
  );
};

export default Dashboard;

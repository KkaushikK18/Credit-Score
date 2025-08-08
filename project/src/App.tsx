import React, { useState } from "react";
import LandingPage from "./components/LandingPage";
import DataInputForm from "./components/DataInputForm";
import ResultsDashboard from "./components/ResultsDashboard";

export interface UserData {
  Age: number;
  EducationLevel: string;
  EmploymentStatus: string;
  AnnualIncome: number;
  MonthlyIncome: number;
  RentPaidOnTimeLast12m: boolean | number;
  UtilityBillsPaidOnTimeLast12m: boolean | number;
  MobileRechargeFrequency: number;
  IncomeStabilityScore: number;
  MonthlyDebtPayments: number;
  UtilityBillsPaymentRatio: number;
}

type View = "landing" | "form" | "results";

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>("landing");
  const [userData, setUserData] = useState<UserData | null>(null);
  const [backendResult, setBackendResult] = useState<any>(null);

  const handleFormSubmit = (data: UserData, backendData: any) => {
    setUserData(data);
    setBackendResult(backendData);
    setCurrentView("results");
  };

  const handleBackToLanding = () => {
    setCurrentView("landing");
    setUserData(null);
    setBackendResult(null);
  };

  return (
    <div className="min-h-screen">
      {currentView === "landing" && (
        <LandingPage onGetStarted={() => setCurrentView("form")} />
      )}

      {currentView === "form" && (
        <DataInputForm
          onSubmit={handleFormSubmit}
          onBack={handleBackToLanding}
        />
      )}

      {currentView === "results" && userData && backendResult && (
        <ResultsDashboard
          userData={userData}
          creditScore={backendResult.credit_score}
          approved={backendResult.loan_approved}
          riskLevel={backendResult.riskLevel}
          breakdown={backendResult.breakdown || []}
          // onGetCoaching={() => console.log("Coaching clicked")}
          onStartOver={handleBackToLanding}
        />
      )}
    </div>
  );
};

export default App;

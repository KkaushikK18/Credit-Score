import React, { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { UserData } from "../App";

interface DataInputFormProps {
  onSubmit: (data: UserData, backendData: any) => void; // backendData contains score + breakdown
  onBack: () => void;
}

const DataInputForm: React.FC<DataInputFormProps> = ({ onSubmit, onBack }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    Age: 18,
    EducationLevel: "",
    EmploymentStatus: "",
    AnnualIncome: 0,
    MonthlyIncome: 0,
    RentPaidOnTimeLast12m: false,
    UtilityBillsPaidOnTimeLast12m: false,
    MobileRechargeFrequency: 0,
    IncomeStabilityScore: 0,
    MonthlyDebtPayments: 0,
    UtilityBillsPaymentRatio: 0,
  });

  const totalSteps = 4;

  const handleInputChange = (
    field: keyof typeof formData,
    value: string | number | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // ✅ Send real data to backend instead of dummy score
// ✅ Send real data to backend instead of dummy score
const sendToBackend = async () => {
  try {
    // Map camelCase/PascalCase keys to snake_case keys the Flask API expects
    const formattedData = {
      age: formData.Age,
      education_level: formData.EducationLevel,
      employment_type: formData.EmploymentStatus,
      annual_income: formData.AnnualIncome,
      monthly_income: formData.MonthlyIncome,
      rent_paid_on_time_last_12m: formData.RentPaidOnTimeLast12m ? 1 : 0,
      utility_bills_paid_on_time_last_12m: formData.UtilityBillsPaidOnTimeLast12m ? 1 : 0,
      mobile_recharge_frequency: formData.MobileRechargeFrequency,
      income_stability_score: formData.IncomeStabilityScore,
      monthly_debt_payments: formData.MonthlyDebtPayments,
      utility_bills_payment_ratio: formData.UtilityBillsPaymentRatio,
    };

    const response = await fetch("http://localhost:5000/api/ml/predict-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formattedData),
    });

    if (!response.ok) {
      throw new Error(`Backend returned status ${response.status}`);
    }

    const backendData = await response.json();
    console.log("✅ Backend result:", backendData);

    // Send form data + backendData to App.tsx
    onSubmit(formData, backendData);
  } catch (error) {
    console.error("❌ Error predicting score:", error);
  }
};


  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      sendToBackend(); // Last step -> send to backend
    }
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
    else onBack();
  };

  const inputClass =
    "w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500";

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-slate-900">
              Basic Info
            </h2>
            <div className="mb-4">
              <label className="block text-slate-700 mb-2">Age</label>
              <input
                type="number"
                min="18"
                value={formData.Age}
                onChange={(e) =>
                  handleInputChange("Age", parseInt(e.target.value) || 0)
                }
                className={inputClass}
              />
            </div>
            <div className="mb-4">
              <label className="block text-slate-700 mb-2">Education Level</label>
              <select
                value={formData.EducationLevel}
                onChange={(e) =>
                  handleInputChange("EducationLevel", e.target.value)
                }
                className={inputClass}
              >
                <option value="">Select Education Level</option>
                <option value="high school">High School</option>
                <option value="bachelor">Bachelor</option>
                <option value="master">Master</option>
                <option value="phd">PhD</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 mb-2">Employment Status</label>
              <select
                value={formData.EmploymentStatus}
                onChange={(e) =>
                  handleInputChange("EmploymentStatus", e.target.value)
                }
                className={inputClass}
              >
                <option value="">Select Employment Status</option>
                <option value="salaried">Salaried</option>
                <option value="self_employed">Self Employed</option>
                <option value="unemployed">Unemployed</option>
              </select>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-slate-900">Income & Bills</h2>
            <div className="mb-4">
              <label className="block text-slate-700 mb-2">Annual Income</label>
              <input
                type="number"
                value={formData.AnnualIncome}
                onChange={(e) =>
                  handleInputChange("AnnualIncome", parseFloat(e.target.value) || 0)
                }
                className={inputClass}
              />
            </div>
            <div className="mb-4">
              <label className="block text-slate-700 mb-2">Monthly Income</label>
              <input
                type="number"
                value={formData.MonthlyIncome}
                onChange={(e) =>
                  handleInputChange("MonthlyIncome", parseFloat(e.target.value) || 0)
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-slate-700 mb-2">Monthly Debt Payments</label>
              <input
                type="number"
                value={formData.MonthlyDebtPayments}
                onChange={(e) =>
                  handleInputChange("MonthlyDebtPayments", parseFloat(e.target.value) || 0)
                }
                className={inputClass}
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-slate-900">Bill History</h2>
            <div className="mb-4 flex items-center">
              <input
                type="checkbox"
                checked={formData.RentPaidOnTimeLast12m}
                onChange={(e) =>
                  handleInputChange("RentPaidOnTimeLast12m", e.target.checked)
                }
                className="mr-2"
              />
              <label className="text-slate-700">Rent Paid on Time?</label>
            </div>
            <div className="mb-4 flex items-center">
              <input
                type="checkbox"
                checked={formData.UtilityBillsPaidOnTimeLast12m}
                onChange={(e) =>
                  handleInputChange("UtilityBillsPaidOnTimeLast12m", e.target.checked)
                }
                className="mr-2"
              />
              <label className="text-slate-700">Utilities Paid on Time?</label>
            </div>
            <div>
              <label className="block text-slate-700 mb-2">Utility Bills Payment Ratio</label>
              <input
                type="number"
                value={formData.UtilityBillsPaymentRatio}
                onChange={(e) =>
                  handleInputChange("UtilityBillsPaymentRatio", parseFloat(e.target.value) || 0)
                }
                className={inputClass}
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-slate-900">Other Factors</h2>
            <div className="mb-4">
              <label className="block text-slate-700 mb-2">Mobile Recharge Frequency</label>
              <input
                type="number"
                value={formData.MobileRechargeFrequency}
                onChange={(e) =>
                  handleInputChange("MobileRechargeFrequency", parseInt(e.target.value) || 0)
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-slate-700 mb-2">Income Stability Score</label>
              <input
                type="number"
                value={formData.IncomeStabilityScore}
                onChange={(e) =>
                  handleInputChange("IncomeStabilityScore", parseInt(e.target.value) || 0)
                }
                className={inputClass}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-10 px-4">
      {renderStep()}

      <div className="max-w-xl mx-auto flex justify-between mt-6">
        <button
          onClick={prevStep}
          className="flex items-center bg-white text-slate-700 px-5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 shadow-sm"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Previous
        </button>
        <button
          onClick={nextStep}
          className="flex items-center bg-gradient-to-r from-teal-600 to-blue-600 text-white px-5 py-2 rounded-xl hover:from-teal-700 hover:to-blue-700 shadow-md"
        >
          {currentStep === totalSteps ? "Submit" : "Next"}
          <ArrowRight className="h-5 w-5 ml-2" />
        </button>
      </div>
    </div>
  );
};

export default DataInputForm;

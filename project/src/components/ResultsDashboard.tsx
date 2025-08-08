import React, { useEffect, useState } from 'react';
import {
  ArrowLeft, AlertCircle, CheckCircle, X, Award, Target, User
} from 'lucide-react';
import { UserData } from '../App';

type RiskLevel = 'Low' | 'Medium' | 'High';

interface BreakdownItem {
  factor: string;
  points: number;
  description?: string;
}

interface ResultsDashboardProps {
  creditScore: number;
  approved: boolean;
  riskLevel?: RiskLevel;
  breakdown?: BreakdownItem[] | Record<string, any>;
  userData: UserData;
  onStartOver: () => void;
}

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  creditScore,
  approved,
  riskLevel,
  breakdown,
  userData,
  onStartOver
}) => {
  const [animatedScore, setAnimatedScore] = useState<number>(300);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [aiTips, setAiTips] = useState<string | null>(null);
  const [loadingTips, setLoadingTips] = useState<boolean>(false);

  // If backend didn't provide a riskLevel, infer it
  const inferredRiskLevel = (() => {
    if (riskLevel) return riskLevel;
    if (creditScore >= 700) return 'Low';
    if (creditScore >= 600) return 'Medium';
    return 'High';
  })() as RiskLevel;

  useEffect(() => {
    setIsVisible(true);

    const target = Math.max(300, Math.min(850, Math.round(creditScore)));
    const duration = 1000;
    const steps = 40;
    const increment = (target - 300) / steps;
    let currentScore = 300;
    setAnimatedScore(300);

    const timer = setInterval(() => {
      currentScore += increment;
      if (currentScore >= target) {
        setAnimatedScore(target);
        clearInterval(timer);

        try {
          localStorage.setItem('credit_score', String(target));
          localStorage.setItem('risk_level', inferredRiskLevel);
          localStorage.setItem('user_data', JSON.stringify(userData));
        } catch {}
      } else {
        setAnimatedScore(Math.round(currentScore));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [creditScore, inferredRiskLevel, userData]);

  const getScoreColor = (score: number) => {
    if (score >= 700) return 'text-green-600';
    if (score >= 600) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRiskBadgeColor = (risk: RiskLevel) => {
    switch (risk) {
      case 'Low': return 'bg-green-100 text-green-800 border-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'High': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  // Call backend for Gemini AI tips
  const handleGetCoaching = async () => {
    setLoadingTips(true);
    setAiTips(null);
    try {
      const res = await fetch("http://localhost:5000/api/coach/gemini-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score: creditScore })
      });

      const data = await res.json();
      setAiTips(data.tips || "No advice received. Please try again.");
    } catch (err) {
      setAiTips("Error fetching AI advice. Please try later: "+ err);
    } finally {
      setLoadingTips(false);
    }
  };

  // Normalize breakdown array/object
  const normalizedBreakdown: BreakdownItem[] = React.useMemo(() => {
    if (!breakdown) return [];
    if (Array.isArray(breakdown)) {
      return breakdown.map((b) => ({
        factor: b.factor ?? 'Unknown',
        points: typeof b.points === 'number' ? b.points : Number(b.points) || 0,
        description: b.description ?? ''
      }));
    }
    return Object.entries(breakdown as Record<string, any>).map(([k, v]) => ({
      factor: k,
      points: typeof v === 'number' ? v : Number(v) || 0,
      description: ''
    }));
  }, [breakdown]);

  const circumference = 2 * Math.PI * 45;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (animatedScore / 850) * circumference;

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onStartOver}
            className="flex items-center text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Start Over
          </button>
          <div className="text-right">
            <div className="text-sm text-slate-500">Your Alternative</div>
            <div className="font-bold text-lg text-slate-900">Credit Score</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Score */}
          <div className={`lg:col-span-2 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
              <h1 className="text-2xl font-bold text-slate-900 mb-2">Your Credit Score</h1>
              <p className="text-slate-600 mb-8">Calculated from the details you provided</p>

              <div className="flex justify-center mb-8">
                <div className="relative">
                  <svg className="transform -rotate-90" width="200" height="200">
                    <circle cx="100" cy="100" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-200" />
                    <circle
                      cx="100" cy="100" r="45"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      className={`${getScoreColor(animatedScore)} transition-all duration-700 ease-out`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className={`text-5xl font-bold ${getScoreColor(animatedScore)}`}>{animatedScore}</div>
                    <div className="text-sm text-slate-500">out of 850</div>
                  </div>
                </div>
              </div>

              <div className={`inline-flex items-center px-4 py-2 rounded-full border ${getRiskBadgeColor(inferredRiskLevel)} font-medium mb-4`}>
                {inferredRiskLevel} Risk
              </div>

              <div className={`p-4 rounded-xl ${approved ? 'bg-green-50' : 'bg-red-50'}`}>
                <div className="flex items-center justify-center">
                  {approved ? (
                    <CheckCircle className="h-6 w-6 text-green-600 mr-2" />
                  ) : (
                    <X className="h-6 w-6 text-red-600 mr-2" />
                  )}
                  <span className={`font-semibold ${approved ? 'text-green-800' : 'text-red-800'}`}>
                    {approved ? 'Likely to be Approved' : 'May Need Improvement'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Details & Breakdown */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center"><User className="mr-2 text-blue-600" /> Your Details</h2>
              <ul className="space-y-2 text-slate-700">
                {Object.entries(userData).map(([key, value]) => (
                  <li key={key}><strong className="capitalize">{key.replace(/([A-Z])/g, ' $1')}:</strong> <span className="ml-2">{String(value)}</span></li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-xl font-bold flex items-center mb-4"><Target className="mr-2 text-teal-600" /> Score Breakdown</h2>
              {normalizedBreakdown.length > 0 ? (
                <div className="space-y-3">
                  {normalizedBreakdown.map((item, idx) => (
                    <div key={idx} className="bg-slate-50 p-3 rounded-xl">
                      <div className="flex justify-between font-medium">
                        <span>{item.factor}</span>
                        <span className={item.points >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {item.points >= 0 ? '+' : ''}{item.points}
                        </span>
                      </div>
                      {item.description && <p className="text-sm text-slate-600 mt-1">{item.description}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-sm">Breakdown not available from backend.</p>
              )}
            </div>

            {/* Coaching */}
            <div className="bg-gradient-to-br from-teal-50 to-blue-50 rounded-2xl p-6 border border-teal-100">
              <div className="flex items-center mb-4">
                <Award className="h-6 w-6 text-teal-600 mr-2" />
                <h3 className="font-bold text-slate-900">What's Next?</h3>
              </div>
              <p className="text-slate-700 mb-4">
                Get personalized recommendations to improve your credit profile.
              </p>
              <button
                onClick={handleGetCoaching}
                disabled={loadingTips}
                className="w-full bg-gradient-to-r from-teal-600 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-teal-700 hover:to-blue-700 transition-all duration-200 transform hover:scale-105"
              >
                {loadingTips ? "Loading Tips..." : "Get Coaching Tips"}
              </button>

              {aiTips && (
                <div className="mt-4 p-4 bg-white rounded-xl shadow-inner text-slate-700 whitespace-pre-line">
                  {aiTips}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="mt-12 bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center mb-6">
            <AlertCircle className="h-6 w-6 text-blue-600 mr-2" />
            <h2 className="text-xl font-bold text-slate-900">How We Calculate Your Score</h2>
          </div>
          <p className="text-slate-600">
            This score is calculated using your provided demographic, income, and payment behavior data through our Random Forest machine learning model hosted on Flask.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResultsDashboard;

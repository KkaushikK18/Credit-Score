import React, { useEffect, useState } from 'react';
import { ArrowLeft, MessageCircle, TrendingUp, Target, CheckCircle, ArrowRight, Lightbulb, Sparkles } from 'lucide-react';
import { CreditScore, UserData } from '../App';

interface CoachingSectionProps {
  creditScore: CreditScore;
  userData: UserData;
  onBack: () => void;
  onStartOver: () => void;
}

interface Recommendation {
  title: string;
  description: string;
  impact: string;
  priority: 'High' | 'Medium' | 'Low';
  category: string;
  icon: React.ReactNode;
}

const CoachingSection: React.FC<CoachingSectionProps> = ({
  creditScore,
  userData,
  onBack,
  onStartOver
}) => {
  const [visibleRecommendations, setVisibleRecommendations] = useState<number>(0);
  const [typingText, setTypingText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [aiTips, setAiTips] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const generateRecommendations = (): Recommendation[] => {
    const recommendations: Recommendation[] = [];

    if (userData.rentPaymentMonths < 12) {
      recommendations.push({
        title: 'Build Your Rent Payment History',
        description: 'Continue paying rent consistently for the next few months.',
        impact: '+2-3 points per month',
        priority: 'High',
        category: 'Rent History',
        icon: <CheckCircle className="h-5 w-5 text-green-600" />
      });
    }

    if (!userData.utilityBillsOnTime) {
      recommendations.push({
        title: 'Pay Utility Bills on Time',
        description: 'Set up reminders for electricity, water, and gas bills.',
        impact: '+25 points',
        priority: 'High',
        category: 'Bills',
        icon: <Target className="h-5 w-5 text-blue-600" />
      });
    }

    const cashFlowRatio = (userData.monthlyIncome - userData.monthlyExpenses) / userData.monthlyIncome;
    if (cashFlowRatio < 0.2) {
      const suggestedReduction = Math.ceil((userData.monthlyExpenses - userData.monthlyIncome * 0.2) / 1000) * 1000;
      recommendations.push({
        title: 'Improve Your Cash Flow',
        description: `Try reducing expenses by ₹${suggestedReduction.toLocaleString()}.`,
        impact: '+10-20 points',
        priority: 'Medium',
        category: 'Cash Flow',
        icon: <TrendingUp className="h-5 w-5 text-purple-600" />
      });
    }

    if (userData.employmentType === 'Unemployed') {
      recommendations.push({
        title: 'Seek Employment Opportunities',
        description: 'Steady income significantly improves creditworthiness.',
        impact: '+20-30 points',
        priority: 'High',
        category: 'Employment',
        icon: <Target className="h-5 w-5 text-indigo-600" />
      });
    } else if (userData.jobDurationMonths < 6) {
      recommendations.push({
        title: 'Build Employment Stability',
        description: 'Stay in your job longer to show reliability.',
        impact: '+1-2 points per month',
        priority: 'Medium',
        category: 'Employment',
        icon: <CheckCircle className="h-5 w-5 text-teal-600" />
      });
    }

    if (creditScore.score < 600) {
      recommendations.push({
        title: 'Consider a Secured Credit Card',
        description: 'Helps build traditional credit history.',
        impact: 'Long-term benefit',
        priority: 'Low',
        category: 'Credit Building',
        icon: <Lightbulb className="h-5 w-5 text-orange-600" />
      });
    }

    recommendations.push({
      title: 'Track Your Progress',
      description: 'Check your score monthly to see improvements.',
      impact: 'Monitoring benefit',
      priority: 'Medium',
      category: 'Tracking',
      icon: <TrendingUp className="h-5 w-5 text-green-600" />
    });

    return recommendations.sort((a, b) => {
      const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  };

  const fetchAIAdvice = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/gemini-advice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ score: creditScore.score }),
      });

      const data = await response.json();
      console.log("✅ AI Coach Tips:", data.tips);
      if (response.ok) {
        setAiTips(data.tips);
      } else {
        setAiTips("Something went wrong while fetching AI advice.");
      }
    } catch (error) {
      console.error("❌ Fetch error:", error);
      setAiTips("AI coach was unable to provide insights right now.");
    } finally {
      setLoading(false);
    }
  };

  const recommendations = generateRecommendations();
  const welcomeMessage = `Hi! Based on your credit score of ${creditScore.score}, I’ve crafted some personalized financial recommendations. Let's improve together!`;

  useEffect(() => {
    let currentIndex = 0;
    const typingInterval = setInterval(() => {
      if (currentIndex < welcomeMessage.length) {
        setTypingText(welcomeMessage.slice(0, currentIndex + 1));
        currentIndex++;
      } else {
        setIsTyping(false);
        clearInterval(typingInterval);

        // Reveal recommendations
        setTimeout(() => {
          const revealInterval = setInterval(() => {
            setVisibleRecommendations(prev => {
              if (prev < recommendations.length) return prev + 1;
              clearInterval(revealInterval);
              return prev;
            });
          }, 500);
        }, 1000);

        // Fetch AI tips
        fetchAIAdvice();
      }
    }, 50);

    return () => clearInterval(typingInterval);
  }, []);

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800 border-red-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button onClick={onBack} className="flex items-center text-slate-600 hover:text-slate-900">
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Results
          </button>
          <button onClick={onStartOver} className="text-slate-600 hover:text-slate-900 font-medium">
            Start Over
          </button>
        </div>

        {/* Welcome Box */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex space-x-4 items-start">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-500 to-blue-500 flex items-center justify-center">
              <MessageCircle className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="bg-slate-50 rounded-2xl p-6">
                <h2 className="text-xl font-bold mb-4 text-slate-900">Your Personal Financial Coach</h2>
                <p className="text-slate-700 leading-relaxed">
                  {typingText}
                  {isTyping && <span className="animate-pulse">|</span>}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Coach Tips */}
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-2xl p-6 mb-6">
          <div className="flex items-center space-x-3 mb-3">
            <Sparkles className="text-yellow-500 h-6 w-6" />
            <h3 className="text-lg font-semibold text-slate-900">Coach Insights (AI)</h3>
          </div>
          {loading ? (
            <p className="text-slate-600 text-sm">⏳ Fetching insights from your AI coach...</p>
          ) : (
            <p className="text-slate-800 text-sm whitespace-pre-wrap">{aiTips}</p>
          )}
        </div>

        {/* Personalized Recommendations */}
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-slate-900 flex items-center">
            <Lightbulb className="h-7 w-7 mr-3 text-yellow-500" />
            Personalized Recommendations
          </h3>
          {recommendations.slice(0, visibleRecommendations).map((rec, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-xl p-6 animate-fadeInUp" style={{ animationDelay: `${index * 100}ms` }}>
              <div className="flex space-x-4 items-start">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                  {rec.icon}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-lg font-semibold text-slate-900">{rec.title}</h4>
                    <div className="flex space-x-2">
                      <span className={`px-3 py-1 text-xs font-medium border rounded-full ${getPriorityBadgeColor(rec.priority)}`}>{rec.priority}</span>
                      <span className="px-3 py-1 text-xs font-medium bg-slate-100 text-slate-700 rounded-full">{rec.category}</span>
                    </div>
                  </div>
                  <p className="text-slate-600 mb-2">{rec.description}</p>
                  <p className="text-sm text-green-600 font-medium">💡 Impact: {rec.impact}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        {visibleRecommendations === recommendations.length && (
          <div className="mt-12 bg-gradient-to-br from-teal-50 to-blue-50 rounded-2xl p-8 border border-teal-100 animate-fadeIn">
            <div className="text-center">
              <div className="inline-flex p-4 bg-white rounded-2xl shadow-sm mb-4">
                <TrendingUp className="h-8 w-8 text-teal-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-slate-900">Ready to Improve?</h3>
              <p className="text-slate-700 mb-6 max-w-2xl mx-auto">
                Implement these tips today. Even small steps can greatly improve your alternative credit score.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button onClick={onBack} className="bg-white text-teal-600 px-6 py-3 rounded-xl font-semibold border border-teal-200 hover:bg-teal-50">
                  Review My Score
                </button>
                <button onClick={onStartOver} className="bg-gradient-to-r from-teal-600 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-teal-700 hover:to-blue-700 flex items-center justify-center group">
                  Check Score Again <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoachingSection;

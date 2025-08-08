import React, { useEffect, useState } from 'react';
import { CreditCard, TrendingUp, Users, Shield, ArrowRight, CheckCircle } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <CreditCard className="h-8 w-8 text-teal-600" />
              <span className="font-bold text-xl text-slate-800">CreditScope</span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#features" className="text-slate-600 hover:text-slate-900 transition-colors">Features</a>
              <a href="#how-it-works" className="text-slate-600 hover:text-slate-900 transition-colors">How it Works</a>
              <a href="#about" className="text-slate-600 hover:text-slate-900 transition-colors">About</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className={`transform transition-all duration-1000 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-8 opacity-0'}`}>
              <h1 className="text-4xl lg:text-6xl font-bold text-slate-900 leading-tight">
                Check Your <span className="bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">Creditworthiness</span> Without a Credit Card
              </h1>
              <p className="mt-6 text-xl text-slate-600 leading-relaxed">
                Use rent, bills, and income to get your score. No credit history needed. 
                Built for those excluded by traditional credit systems.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={onGetStarted}
                  className="bg-gradient-to-r from-teal-600 to-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-teal-700 hover:to-blue-700 transform hover:scale-105 transition-all duration-200 flex items-center justify-center group shadow-lg"
                >
                  Start Now <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="border-2 border-slate-300 text-slate-700 px-8 py-4 rounded-xl font-semibold hover:border-slate-400 hover:bg-slate-50 transition-all duration-200">
                  Learn More
                </button>
                
              </div>
            </div>
            <div className={`transform transition-all duration-1000 delay-300 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'}`}>
              <div className="relative">
                <div className="bg-gradient-to-br from-teal-400 to-blue-500 rounded-2xl p-8 shadow-2xl">
                  <div className="bg-white rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-slate-500">Credit Score</span>
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    </div>
                    <div className="text-4xl font-bold text-slate-900 mb-2">742</div>
                    <div className="text-sm text-green-600 font-medium">Excellent Score</div>
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Rent History</span>
                        <span className="text-green-600">+35</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Cash Flow</span>
                        <span className="text-green-600">+25</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Employment</span>
                        <span className="text-green-600">+30</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900">Why Choose Alternative Credit Scoring?</h2>
            <p className="mt-4 text-xl text-slate-600">Fair, inclusive, and transparent credit evaluation for everyone</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Users className="h-8 w-8 text-teal-600" />,
                title: "Inclusive by Design",
                description: "Built for those without traditional credit history"
              },
              {
                icon: <Shield className="h-8 w-8 text-blue-600" />,
                title: "Secure & Private",
                description: "Your data is encrypted and never shared"
              },
              {
                icon: <TrendingUp className="h-8 w-8 text-green-600" />,
                title: "Real-time Results",
                description: "Get your credit score instantly"
              },
              {
                icon: <CheckCircle className="h-8 w-8 text-purple-600" />,
                title: "Transparent Process",
                description: "Understand exactly how your score is calculated"
              }
            ].map((feature, index) => (
              <div key={index} className="text-center group">
                <div className="bg-slate-50 rounded-2xl p-6 group-hover:bg-slate-100 transition-colors duration-200">
                  <div className="inline-flex p-3 bg-white rounded-xl shadow-sm mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-slate-600">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900">How It Works</h2>
            <p className="mt-4 text-xl text-slate-600">Three simple steps to get your alternative credit score</p>
          </div>
          <div className="grid lg:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Share Your Information",
                description: "Tell us about your rent, bills, income, and employment. All information is secure and private."
              },
              {
                step: "02", 
                title: "Get Your Score",
                description: "Our algorithm analyzes your alternative data and calculates your creditworthiness instantly."
              },
              {
                step: "03",
                title: "Improve Your Profile",
                description: "Receive personalized recommendations to strengthen your financial profile over time."
              }
            ].map((step, index) => (
              <div key={index} className="relative">
                <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow duration-200">
                  <div className="text-4xl font-bold text-teal-600 mb-4">{step.step}</div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">{step.title}</h3>
                  <p className="text-slate-600">{step.description}</p>
                </div>
                {index < 2 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-slate-300"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-teal-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to Discover Your Credit Potential?
          </h2>
          <p className="text-xl text-teal-100 mb-8">
            Join thousands who've unlocked their financial future with alternative credit scoring
          </p>
          <button 
            onClick={onGetStarted}
            className="bg-white text-teal-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-50 transform hover:scale-105 transition-all duration-200 inline-flex items-center group shadow-lg"
          >
            Get Started Today <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <CreditCard className="h-6 w-6 text-teal-400" />
                <span className="font-bold text-lg text-white">CreditScope</span>
              </div>
              <p className="text-sm">Empowering financial inclusion through alternative credit scoring.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">How it Works</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Data Protection</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2024 CreditScope. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
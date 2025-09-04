import { useState } from "react";
import { motion } from "framer-motion";
import { 
  TrendingUp, 
  Activity, 
  Search, 
  GraduationCap, 
  Upload, 
  Brain, 
  Target, 
  Zap, 
  BarChart3, 
  Shield, 
  BookOpen,
  Check,
  ChevronDown,
  Twitter,
  Linkedin,
  Mail,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/navbar";
import { AuthModal } from "@/components/auth-modal";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation();
  const [authModal, setAuthModal] = useState<"login" | "signup" | null>(null);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const { user } = useAuth();
  const { t } = useLanguage();

  const handleGetStarted = () => {
    if (user) {
      setLocation("/dashboard");
    } else {
      setAuthModal("signup");
    }
  };

  const features = [
    {
      icon: Zap,
      title: "AI Trade Analysis",
      description: "Advanced pattern recognition and market structure analysis"
    },
    {
      icon: TrendingUp,
      title: "Swing Trading",
      description: "Multi-day to multi-week trading opportunities analysis"
    },
    {
      icon: Activity,
      title: "Scalp Trading",
      description: "Ultra-short term trading opportunities for quick profits"
    },
    {
      icon: BarChart3,
      title: "Price Action Analysis",
      description: "Deep analysis of price movements and market psychology"
    },
    {
      icon: Shield,
      title: "Risk Management",
      description: "Advanced position sizing and risk calculation tools"
    },
    {
      icon: BookOpen,
      title: "Trade Journaling",
      description: "Track and analyze your trading performance over time"
    }
  ];

  const faqs = [
    {
      question: "How accurate is the AI analysis?",
      answer: "Our AI model has been trained on millions of chart patterns and achieves 85%+ accuracy in pattern recognition. However, all analysis should be combined with your own research and risk management."
    },
    {
      question: "Does it work for different trading styles?",
      answer: "Yes! ScreenTrade supports both swing trading (multi-day holds) and scalp trading (short-term moves). Our AI adapts its analysis based on the timeframe and style you specify."
    },
    {
      question: "What markets are supported?",
      answer: "ScreenTrade works with all markets including stocks, forex, crypto, commodities, and indices. Our AI recognizes universal chart patterns across all asset classes."
    }
  ];

  return (
    <div className="landing-bg text-white min-h-screen">
      <Navbar onLogin={() => setAuthModal("login")} onSignup={() => setAuthModal("signup")} />
      
      {/* Hero Section */}
      <section className="px-4 sm:px-6 lg:px-8 pt-16 pb-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
                Trade like a pro, <span className="text-primary">without the guru</span>
              </h1>
              <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                AI-powered chart analysis that delivers actionable trade plans. Upload your charts and get instant insights for better trading decisions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={handleGetStarted}
                  size="lg" 
                  className="text-lg px-8 py-4"
                  data-testid="button-analyze-chart"
                >
                  Analyze a Chart
                </Button>
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="text-lg px-8 py-4"
                  data-testid="button-view-pricing"
                >
                  View Pricing
                </Button>
              </div>
            </motion.div>
            
            {/* Hero Chart Demo */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <Card className="p-6 shadow-lg border border-border">
                <CardContent className="p-0">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold" data-testid="text-analysis-title">BTC/USD Analysis</h3>
                    <span className="bg-green-500 text-black px-2 py-1 rounded-md text-sm font-medium" data-testid="text-signal">
                      BUY SIGNAL
                    </span>
                  </div>
                  {/* Simple chart visualization with SVG */}
                  <svg width="100%" height="200" viewBox="0 0 400 200" className="mb-4">
                    <defs>
                      <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{ stopColor: "#7C3AED", stopOpacity: 0.3 }} />
                        <stop offset="100%" style={{ stopColor: "#7C3AED", stopOpacity: 0 }} />
                      </linearGradient>
                    </defs>
                    <polyline 
                      fill="none" 
                      stroke="#7C3AED" 
                      strokeWidth="2" 
                      points="20,150 60,120 100,130 140,100 180,110 220,80 260,90 300,60 340,70 380,50"
                    />
                    <polygon 
                      fill="url(#chartGradient)" 
                      points="20,150 60,120 100,130 140,100 180,110 220,80 260,90 300,60 340,70 380,50 380,180 20,180"
                    />
                    <line 
                      x1="20" y1="110" x2="380" y2="110" 
                      stroke="#ef4444" 
                      strokeWidth="1" 
                      strokeDasharray="5,5" 
                      opacity="0.7"
                    />
                    <line 
                      x1="20" y1="160" x2="380" y2="160" 
                      stroke="#22c55e" 
                      strokeWidth="1" 
                      strokeDasharray="5,5" 
                      opacity="0.7"
                    />
                  </svg>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-primary font-medium" data-testid="text-confidence">87% Confidence</span>
                    <span className="text-gray-400" data-testid="text-pattern">Cup & Handle Pattern</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trusted by Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-16 border-t border-gray-800">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-400 mb-8">Trusted by traders from</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center opacity-60">
            <div className="text-center">
              <div className="text-2xl font-bold">USA</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">Brazil</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">Europe</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">Asia</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-gray-300">Simple, fast, and powerful chart analysis in three steps</p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Upload, title: "1. Upload Chart", description: "Upload your trading chart screenshot or image from any platform" },
              { icon: Brain, title: "2. AI Analysis", description: "Our AI analyzes patterns, levels, and market structure instantly" },
              { icon: Target, title: "3. Trade Plan", description: "Get actionable insights with entry, stop loss, and take profit levels" }
            ].map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="bg-primary/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <step.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">{step.title}</h3>
                <p className="text-gray-400">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 sm:px-6 lg:px-8 py-24 bg-card">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Features</h2>
            <p className="text-xl text-gray-300">Everything you need for successful trading analysis</p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="p-6 bg-secondary border border-border">
                  <CardContent className="p-0">
                    <div className="bg-primary/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                    <p className="text-gray-400">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What Traders Say</h2>
          </motion.div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                name: "Marcus Johnson",
                role: "Day Trader",
                image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=400",
                quote: "ScreenTrade's AI analysis has improved my win rate by 30%. The pattern recognition is incredibly accurate and saves me hours of manual analysis."
              },
              {
                name: "Sarah Chen",
                role: "Swing Trader",
                image: "https://images.unsplash.com/photo-1494790108755-2616b612b950?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=400",
                quote: "The risk management tools are game-changing. I never enter a trade without using ScreenTrade's position calculator first."
              }
            ].map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
              >
                <Card className="p-8 border border-border">
                  <CardContent className="p-0">
                    <div className="flex items-center mb-4">
                      <img 
                        src={testimonial.image}
                        alt={`${testimonial.name} headshot`}
                        className="w-12 h-12 rounded-full mr-4"
                        data-testid={`img-testimonial-${index}`}
                      />
                      <div>
                        <div className="font-semibold" data-testid={`text-testimonial-name-${index}`}>
                          {testimonial.name}
                        </div>
                        <div className="text-sm text-gray-400" data-testid={`text-testimonial-role-${index}`}>
                          {testimonial.role}
                        </div>
                      </div>
                      <div className="ml-auto bg-green-500 text-black px-2 py-1 rounded-md text-xs font-medium">
                        Verified
                      </div>
                    </div>
                    <p className="text-gray-300 italic" data-testid={`text-testimonial-quote-${index}`}>
                      "{testimonial.quote}"
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="px-4 sm:px-6 lg:px-8 py-24 bg-card">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple Pricing</h2>
            <p className="text-xl text-gray-300">One plan, unlimited possibilities</p>
          </motion.div>
          
          <div className="max-w-lg mx-auto">
            <Card className="p-8 bg-secondary border border-border relative">
              <CardContent className="p-0">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold mb-2">Pro Plan</h3>
                  <div className="text-4xl font-bold text-primary mb-2">
                    $19.99<span className="text-lg text-gray-400">/month</span>
                  </div>
                  <p className="text-gray-400">Everything you need to trade like a pro</p>
                </div>
                
                <ul className="space-y-4 mb-8">
                  {[
                    "Unlimited AI chart analysis",
                    "Swing & scalp trading patterns",
                    "Advanced risk management",
                    "Trade journaling system",
                    "Learning center access",
                    "Real-time market insights",
                    "Position calculator",
                    "AI performance reviews"
                  ].map((feature, index) => (
                    <li key={feature} className="flex items-center">
                      <Check className="w-5 h-5 text-green-500 mr-3" />
                      <span data-testid={`text-feature-${index}`}>{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  onClick={() => setAuthModal("signup")} 
                  className="w-full py-3"
                  data-testid="button-start-trial"
                >
                  Start Free Trial
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          </motion.div>
          
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index} className="border border-border">
                <CardContent className="p-0">
                  <button 
                    className="w-full p-6 text-left flex items-center justify-between focus:outline-none"
                    onClick={() => setFaqOpen(faqOpen === index ? null : index)}
                    data-testid={`button-faq-${index}`}
                  >
                    <span className="text-lg font-semibold">{faq.question}</span>
                    <ChevronDown 
                      className={`w-5 h-5 transition-transform ${faqOpen === index ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {faqOpen === index && (
                    <div className="px-6 pb-6">
                      <p className="text-gray-400" data-testid={`text-faq-answer-${index}`}>
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-sm font-bold">
                  ST
                </div>
                <span className="text-xl font-bold">ScreenTrade</span>
              </div>
              <p className="text-gray-400">AI mentorship. No gurus—just data.</p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Home</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Dashboard</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <Twitter className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <Linkedin className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <Mail className="w-5 h-5" />
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Language</h4>
              <select className="bg-secondary text-white border border-border rounded-md px-3 py-2">
                <option value="en">English</option>
                <option value="pt">Português</option>
                <option value="es">Español</option>
              </select>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2024 ScreenTrade AI. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      {authModal && (
        <AuthModal 
          type={authModal} 
          onClose={() => setAuthModal(null)}
          onSwitch={(type) => setAuthModal(type)}
        />
      )}
    </div>
  );
}

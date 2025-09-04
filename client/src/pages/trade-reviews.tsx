import { useState } from "react";
import { motion } from "framer-motion";
import { Search, UserCheck, TrendingUp, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sidebar } from "@/components/sidebar";
import { FinancialDisclaimer } from "@/components/financial-disclaimer";
import { ChartUpload } from "@/components/chart-upload";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function TradeReviews() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [tradeDescription, setTradeDescription] = useState("");
  const [tradeType, setTradeType] = useState("swing");
  const [outcome, setOutcome] = useState("win");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  if (!user) {
    setLocation("/");
    return null;
  }

  const handleAnalyzeTrade = async () => {
    if (!selectedFile || !tradeDescription) {
      toast({
        title: "Missing Information",
        description: "Please upload a chart image and describe your trade.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    
    // Simulate analysis delay
    setTimeout(() => {
      setIsAnalyzing(false);
      toast({
        title: "Trade Analysis Complete!",
        description: "Your trade review has been analyzed. Check the insights below.",
      });
    }, 3000);
  };

  const analysisFeatures = [
    {
      icon: Search,
      title: "Pattern Recognition",
      description: "Identify chart patterns"
    },
    {
      icon: UserCheck,
      title: "Personalized Advice",
      description: "Get tailored recommendations"
    },
    {
      icon: TrendingUp,
      title: "Risk Analysis",
      description: "Optimize your risk/reward"
    }
  ];

  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1 ml-64">
        {/* Topbar */}
        <div className="surface-1 px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold" data-testid="text-page-title">Trade Review & Analysis</h1>
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gray-600 rounded-full"></div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-8">
              <h2 className="text-3xl font-bold mb-2">Trade Review & Analysis</h2>
              <p className="text-gray-400">
                Upload your trade data or screenshots to get personalized feedback, performance metrics, 
                and educational insights to improve your trading
              </p>
            </div>
            
            <FinancialDisclaimer />
            
            {/* Trade Analysis Section */}
            <Card className="border border-border p-6 mb-6">
              <CardContent className="p-0">
                <h3 className="text-xl font-semibold mb-4 flex items-center">
                  <Search className="w-5 h-5 mr-2 text-primary" />
                  Trade Analysis
                </h3>
                <p className="text-gray-400 mb-6">
                  Submit your completed trade for AI-powered review and personalized improvement tips
                </p>
                
                <div className="grid lg:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-4">Upload Trade Image</h4>
                    <ChartUpload onFileSelect={setSelectedFile} />
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-4">Describe Your Trade</h4>
                    <Textarea
                      rows={6}
                      placeholder="Tell us about your trade setup, what you were thinking, and what happened..."
                      value={tradeDescription}
                      onChange={(e) => setTradeDescription(e.target.value)}
                      className="resize-none mb-4"
                      data-testid="textarea-trade-description"
                    />
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="trade-type">Trade Type</Label>
                        <Select value={tradeType} onValueChange={setTradeType}>
                          <SelectTrigger data-testid="select-trade-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="swing">Swing Trade</SelectItem>
                            <SelectItem value="scalp">Scalp Trade</SelectItem>
                            <SelectItem value="day">Day Trade</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="outcome">Outcome</Label>
                        <Select value={outcome} onValueChange={setOutcome}>
                          <SelectTrigger data-testid="select-outcome">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="win">Win</SelectItem>
                            <SelectItem value="loss">Loss</SelectItem>
                            <SelectItem value="breakeven">Break Even</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end mt-6">
                  <Button
                    onClick={handleAnalyzeTrade}
                    disabled={isAnalyzing || !selectedFile || !tradeDescription}
                    data-testid="button-analyze-trade"
                  >
                    {isAnalyzing ? "Analyzing..." : "Analyze My Trade"}
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Analysis Features */}
            <div className="grid md:grid-cols-3 gap-6">
              {analysisFeatures.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card className="p-6 border border-border text-center">
                    <CardContent className="p-0">
                      <div className="bg-primary/20 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <feature.icon className="w-6 h-6 text-primary" />
                      </div>
                      <h4 className="font-semibold mb-2" data-testid={`text-feature-title-${index}`}>
                        {feature.title}
                      </h4>
                      <p className="text-gray-400 text-sm" data-testid={`text-feature-desc-${index}`}>
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

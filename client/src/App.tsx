import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "./hooks/use-auth";
import { LanguageProvider } from "./hooks/use-language";
import { useMetaPixel } from "./hooks/useMetaPixel";
import { useRoutePersistence } from "./hooks/use-route-persistence";
import { useEffect } from "react";
import { TourProvider } from "./contexts/tour-context";

import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import SwingTrading from "@/pages/swing-trading";
import ScalpTrading from "@/pages/scalp-trading";
import TradeReviews from "@/pages/trade-reviews";
import LearningCenter from "@/pages/learning-center";
import Journal from "@/pages/journal";
import Plans from "@/pages/plans";
import Settings from "@/pages/settings";
import AdminPanel from "@/pages/admin";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminUsers from "@/pages/admin-users";
import AdminMonitoring from "@/pages/admin-monitoring";
import AdminWebhook from "@/pages/admin-webhook";
import AdminLogin from "@/pages/admin-login";
import FinancialManager from "@/pages/financial-manager";
import BinaryOptions from "@/pages/binary-options";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/swing-trading" component={SwingTrading} />
      <Route path="/scalp-trading" component={ScalpTrading} />
      <Route path="/trade-reviews" component={TradeReviews} />
      <Route path="/learning" component={LearningCenter} />
      <Route path="/journal" component={Journal} />
      <Route path="/plans" component={Plans} />
      <Route path="/settings" component={Settings} />
      <Route path="/gestao" component={FinancialManager} />
      <Route path="/financial-manager" component={FinancialManager} />
      <Route path="/binary-options" component={BinaryOptions} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/monitoring" component={AdminMonitoring} />
      <Route path="/admin/webhook" component={AdminWebhook} />
      <Route path="/admin" component={AdminDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  // Inicializar Meta Pixel
  useMetaPixel();
  
  // Persistência de rota
  const { restoreRoute } = useRoutePersistence();
  
  // Restaurar rota salva na inicialização
  useEffect(() => {
    // Delay to ensure auth has time to load
    const timer = setTimeout(() => {
      restoreRoute();
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);
  
  return <Router />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
          <TourProvider>
            <TooltipProvider>
              <Toaster />
              <AppContent />
            </TooltipProvider>
          </TourProvider>
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

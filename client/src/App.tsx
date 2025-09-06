import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "./hooks/use-auth";
import { LanguageProvider } from "./hooks/use-language";
import { useMetaPixel } from "./hooks/useMetaPixel";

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
import AdminLogin from "@/pages/admin-login";
import FinancialManager from "@/pages/financial-manager";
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
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={AdminPanel} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  // Inicializar Meta Pixel - comentado temporariamente
  // useMetaPixel();
  
  return <Router />;
}

function App() {
  return (
    <div style={{ padding: '20px', background: 'white', color: 'black', minHeight: '100vh' }}>
      <h1>NEXTGREEN - Sistema Funcionando</h1>
      <p>Teste básico: Se você vê esta mensagem, o React está funcionando!</p>
      <div>Data atual: {new Date().toLocaleString()}</div>
    </div>
  );
}

/*
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <AppContent />
          </TooltipProvider>
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
*/

export default App;

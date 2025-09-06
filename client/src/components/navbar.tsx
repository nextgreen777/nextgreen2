import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "./language-switcher";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import logoUrl from "@assets/ChatGPT Image 5 de set. de 2025, 21_51_58_1757119927164.png";

interface NavbarProps {
  onLogin: () => void;
  onSignup: () => void;
}

export function Navbar({ onLogin, onSignup }: NavbarProps) {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();

  const handleDashboard = () => {
    if (user) {
      setLocation("/dashboard");
    } else {
      onLogin();
    }
  };

  return (
    <nav className="border-b border-gray-800 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-20">
        <div className="flex items-center space-x-2">
          <img 
            src={logoUrl} 
            alt="NEXTGREEN Logo" 
            className="h-12 md:h-20 w-auto transition-all duration-300 hover:scale-105"
          />
        </div>
        
        <div className="hidden md:flex items-center space-x-8">
          <a href="#pricing" className="text-gray-300 hover:text-white transition-colors">
            {t("nav.pricing")}
          </a>
          <a href="#faq" className="text-gray-300 hover:text-white transition-colors">
            {t("nav.faq")}
          </a>
          {user ? (
            <Button 
              onClick={handleDashboard}
              variant="outline"
              data-testid="button-dashboard"
            >
              {t("nav.dashboard")}
            </Button>
          ) : (
            <>
              <button 
                onClick={onLogin}
                className="text-gray-300 hover:text-white transition-colors"
                data-testid="button-login"
              >
                {t("auth.login")}
              </button>
              <Button 
                onClick={onSignup}
                data-testid="button-signup"
              >
                {t("auth.signup")}
              </Button>
            </>
          )}
        </div>

        <LanguageSwitcher />
      </div>
    </nav>
  );
}

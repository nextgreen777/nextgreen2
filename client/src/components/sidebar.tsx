import { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  TrendingUp, 
  TrendingDown,
  Activity, 
  Search, 
  GraduationCap, 
  BookOpen, 
  CreditCard, 
  Settings, 
  LogOut,
  Menu,
  X,
  Calculator
} from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { LanguageSwitcher } from "./language-switcher";
import { Button } from "@/components/ui/button";
import logoUrl from "@assets/ChatGPT Image 5 de set. de 2025, 21_51_58_1757119927164.png";

interface SidebarItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
}

const getTradingTools = (t: (key: string) => string): SidebarItem[] => [
  { id: "dashboard", title: t("nav.dashboard"), icon: LayoutDashboard, path: "/dashboard" },
  { id: "scalp", title: t("nav.scalpTrading"), icon: Activity, path: "/scalp-trading" },
  { id: "swing", title: t("nav.swingTrading"), icon: TrendingUp, path: "/swing-trading" },
  { id: "financial", title: t("nav.financialManager"), icon: Calculator, path: "/gestao" },
];

const getAnalysisTools = (t: (key: string) => string): SidebarItem[] => [
  { id: "reviews", title: t("nav.tradeReviews"), icon: Search, path: "/trade-reviews" },
  { id: "binary", title: "Opções Binárias", icon: TrendingDown, path: "/binary-options" },
  { id: "learning", title: t("nav.learning"), icon: GraduationCap, path: "/learning" },
  { id: "journal", title: t("nav.journal"), icon: BookOpen, path: "/journal" },
];

const getAccountTools = (t: (key: string) => string): SidebarItem[] => [
  { id: "plans", title: t("nav.plans"), icon: CreditCard, path: "/plans" },
  { id: "settings", title: t("nav.settings"), icon: Settings, path: "/settings" },
];

export function Sidebar() {
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const { logout } = useAuth();
  const { t } = useLanguage();

  const isActive = (path: string) => location === path;
  
  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);
  
  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const sidebar = document.getElementById('mobile-sidebar');
      const menuButton = document.getElementById('mobile-menu-button');
      if (sidebar && !sidebar.contains(event.target as Node) && 
          menuButton && !menuButton.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isMobileMenuOpen]);

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const ExpandedSidebarSection = ({ title, items }: { title: string; items: SidebarItem[] }) => (
    <div className="mb-6">
      {isExpanded && (
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1 transition-opacity duration-300">
          {title}
        </h3>
      )}
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <button
              onClick={() => setLocation(item.path)}
              className={`w-full text-left rounded-lg transition-all duration-200 flex items-center group relative ${
                isExpanded ? 'px-3 py-2.5' : 'p-2 justify-center'
              } ${
                isActive(item.path)
                  ? "bg-primary text-white"
                  : "hover:bg-gray-700 text-gray-300"
              }`}
              data-testid={`nav-${item.id}`}
            >
              <item.icon className={`w-5 h-5 flex-shrink-0 ${isExpanded ? 'mr-3' : ''} transition-all duration-200`} />
              <span className={`transition-all duration-200 whitespace-nowrap overflow-hidden ${
                isExpanded ? 'opacity-100 translate-x-0 w-auto' : 'opacity-0 -translate-x-2 w-0'
              }`}>
                {item.title}
              </span>
              
              {/* Tooltip for collapsed state */}
              {!isExpanded && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
                  {item.title}
                </div>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  const DesktopSidebarContent = () => (
    <div className="h-full flex flex-col">
      {/* Logo */}
      {isExpanded && (
        <div className="flex items-center space-x-3 px-1 mb-8 transition-all duration-200">
          <img 
            src={logoUrl} 
            alt="NEXTGREEN Logo" 
            className="h-12 sm:h-14 md:h-16 lg:h-18 xl:h-20 w-auto transition-all duration-300 hover:scale-110 hover:brightness-125 hover:drop-shadow-[0_0_15px_rgba(59,130,246,0.5)] drop-shadow-[0_0_8px_rgba(59,130,246,0.3)] brightness-110 filter"
          />
        </div>
      )}
      
      {/* Navigation */}
      <nav role="navigation" className="flex-1">
        <ExpandedSidebarSection title={t("nav.tradingTools")} items={getTradingTools(t)} />
        <ExpandedSidebarSection title={t("nav.analysisLearning")} items={getAnalysisTools(t)} />
        <ExpandedSidebarSection title={t("nav.account")} items={getAccountTools(t)} />
      </nav>
      
      {/* Bottom Section */}
      <div className="pt-6 border-t border-gray-700">
        {/* Language Switcher */}
        <div className={`mb-4 transition-all duration-200 ${
          isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}>
          <LanguageSwitcher />
        </div>
        
        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className={`w-full text-left rounded-lg hover:bg-gray-700 transition-all duration-200 text-gray-400 flex items-center group relative ${
            isExpanded ? 'px-3 py-2.5' : 'p-2 justify-center'
          }`}
          data-testid="button-logout"
        >
          <LogOut className={`w-5 h-5 flex-shrink-0 ${isExpanded ? 'mr-3' : ''} transition-all duration-200`} />
          <span className={`transition-all duration-200 whitespace-nowrap overflow-hidden ${
            isExpanded ? 'opacity-100 translate-x-0 w-auto' : 'opacity-0 -translate-x-2 w-0'
          }`}>
            {t("nav.logout")}
          </span>
          
          {/* Tooltip for collapsed state */}
          {!isExpanded && (
            <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
              {t("nav.logout")}
            </div>
          )}
        </button>
      </div>
    </div>
  );

  const MobileSidebarContent = () => (
    <>
      <div className="flex items-center space-x-2 mb-8">
        <img 
          src={logoUrl} 
          alt="NEXTGREEN Logo" 
          className="h-14 sm:h-16 md:h-18 lg:h-20 w-auto transition-all duration-300 hover:scale-110 hover:brightness-125 hover:drop-shadow-[0_0_20px_rgba(59,130,246,0.6)] drop-shadow-[0_0_10px_rgba(59,130,246,0.4)] brightness-110 filter"
        />
      </div>
      
      <nav className="space-y-6">
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {t("nav.tradingTools")}
          </h3>
          <ul className="space-y-2">
            {getTradingTools(t).map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setLocation(item.path)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center ${
                    isActive(item.path)
                      ? "bg-primary text-white"
                      : "hover:bg-gray-700 text-gray-300"
                  }`}
                  data-testid={`nav-${item.id}`}
                >
                  <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                  {item.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
        
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {t("nav.analysisLearning")}
          </h3>
          <ul className="space-y-2">
            {getAnalysisTools(t).map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setLocation(item.path)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center ${
                    isActive(item.path)
                      ? "bg-primary text-white"
                      : "hover:bg-gray-700 text-gray-300"
                  }`}
                  data-testid={`nav-${item.id}`}
                >
                  <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                  {item.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
        
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            {t("nav.account")}
          </h3>
          <ul className="space-y-2">
            {getAccountTools(t).map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setLocation(item.path)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center ${
                    isActive(item.path)
                      ? "bg-primary text-white"
                      : "hover:bg-gray-700 text-gray-300"
                  }`}
                  data-testid={`nav-${item.id}`}
                >
                  <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                  {item.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      
      <div className="mt-8 pt-6 border-t border-gray-700">
        <div className="mb-4">
          <LanguageSwitcher />
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-700 transition-colors text-gray-400 flex items-center"
          data-testid="button-logout"
        >
          <LogOut className="w-5 h-5 mr-3 flex-shrink-0" />
          {t("nav.logout")}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar - Always thin, hover to expand */}
      <div 
        className={`hidden lg:block surface-2 h-screen fixed left-0 top-0 overflow-visible z-30 transition-all duration-300 ease-in-out ${
          isExpanded ? 'w-64' : 'w-16'
        }`}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
      >
        <div className="p-4 h-full overflow-y-auto custom-scrollbar">
          <DesktopSidebarContent />
        </div>
      </div>


      {/* Mobile Menu Button */}
      <Button
        id="mobile-menu-button"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-gray-800 hover:bg-gray-700 text-white p-2"
        size="sm"
      >
        {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </Button>

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black bg-opacity-50" />
      )}

      {/* Mobile Sidebar */}
      <div
        id="mobile-sidebar"
        className={`lg:hidden w-64 surface-2 p-6 h-screen fixed left-0 top-0 overflow-y-auto custom-scrollbar z-50 transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <MobileSidebarContent />
      </div>
    </>
  );
}
import { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  TrendingUp, 
  Activity, 
  Search, 
  GraduationCap, 
  BookOpen, 
  CreditCard, 
  Settings, 
  LogOut,
  Menu,
  X,
  Calculator,
  MessageCircle
} from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { LanguageSwitcher } from "./language-switcher";
import { Button } from "@/components/ui/button";

interface SidebarItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
}

const getTradingTools = (t: (key: string) => string): SidebarItem[] => [
  { id: "dashboard", title: t("nav.dashboard"), icon: LayoutDashboard, path: "/dashboard" },
  { id: "swing", title: t("nav.swingTrading"), icon: TrendingUp, path: "/swing-trading" },
  { id: "scalp", title: t("nav.scalpTrading"), icon: Activity, path: "/scalp-trading" },
  { id: "financial", title: t("nav.financialManager"), icon: Calculator, path: "/gestao" },
];

const getAnalysisTools = (t: (key: string) => string): SidebarItem[] => [
  { id: "reviews", title: t("nav.tradeReviews"), icon: Search, path: "/trade-reviews" },
  { id: "learning", title: t("nav.learning"), icon: GraduationCap, path: "/learning" },
  { id: "journal", title: t("nav.journal"), icon: BookOpen, path: "/journal" },
  { id: "chat", title: t("nav.chat"), icon: MessageCircle, path: "/chat" },
];

const getAccountTools = (t: (key: string) => string): SidebarItem[] => [
  { id: "plans", title: t("nav.plans"), icon: CreditCard, path: "/plans" },
  { id: "settings", title: t("nav.settings"), icon: Settings, path: "/settings" },
];

export function Sidebar() {
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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

  const SidebarSection = ({ title, items }: { title: string; items: SidebarItem[] }) => (
    <div>
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
        {title}
      </h3>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <button
              onClick={() => setLocation(item.path)}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center ${
                isActive(item.path)
                  ? "bg-primary text-white"
                  : "hover:bg-gray-700 text-gray-300"
              }`}
              data-testid={`nav-${item.id}`}
            >
              <item.icon className="w-4 h-4 mr-3" />
              {item.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  const SidebarContent = () => (
    <>
      <div className="flex items-center space-x-2 mb-8">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-sm font-bold">
          ST
        </div>
        <span className="text-xl font-bold">ScreenTrade</span>
      </div>
      
      <nav className="space-y-6">
        <SidebarSection title={t("nav.tradingTools")} items={getTradingTools(t)} />
        <SidebarSection title={t("nav.analysisLearning")} items={getAnalysisTools(t)} />
        <SidebarSection title={t("nav.account")} items={getAccountTools(t)} />
      </nav>
      
      <div className="mt-8 pt-6 border-t border-gray-700">
        <div className="mb-4">
          <LanguageSwitcher />
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors text-gray-400 flex items-center"
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4 mr-3" />
          {t("nav.logout")}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-64 surface-2 p-6 h-screen fixed left-0 top-0 overflow-y-auto custom-scrollbar">
        <SidebarContent />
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
        <SidebarContent />
      </div>
    </>
  );
}

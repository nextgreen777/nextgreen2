import { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Settings, 
  LogOut,
  Menu,
  X,
  BarChart3,
  Shield,
  Database,
  Activity,
  FileText,
  Cog,
  Key
} from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { LanguageSwitcher } from "./language-switcher";
import { Button } from "@/components/ui/button";
import logoUrl from "@assets/ChatGPT Image 5 de set. de 2025, 21_51_58_1757119927164.png";

interface AdminSidebarItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  description?: string;
}

const getAdminTools = (): AdminSidebarItem[] => [
  { 
    id: "dashboard", 
    title: "Visão Geral", 
    icon: LayoutDashboard, 
    path: "/admin",
    description: "Dashboard principal com estatísticas"
  },
  { 
    id: "users", 
    title: "Usuários", 
    icon: Users, 
    path: "/admin/users",
    description: "Gerenciar contas de usuários"
  },
  { 
    id: "plans", 
    title: "Planos", 
    icon: CreditCard, 
    path: "/admin/plans",
    description: "Gerenciar planos e preços"
  },
  { 
    id: "analytics", 
    title: "Relatórios", 
    icon: BarChart3, 
    path: "/admin/reports",
    description: "Estatísticas e análises"
  },
];

const getSystemTools = (): AdminSidebarItem[] => [
  { 
    id: "system-config", 
    title: "Configurações", 
    icon: Cog, 
    path: "/admin/system",
    description: "Configurações do sistema"
  },
  { 
    id: "api-config", 
    title: "APIs", 
    icon: Key, 
    path: "/admin/apis",
    description: "OpenAI, Facebook, Stripe"
  },
  { 
    id: "database", 
    title: "Banco de Dados", 
    icon: Database, 
    path: "/admin/database",
    description: "Gestão do banco"
  },
  { 
    id: "logs", 
    title: "Logs", 
    icon: FileText, 
    path: "/admin/logs",
    description: "Auditoria e logs"
  },
  { 
    id: "monitoring", 
    title: "Monitoramento", 
    icon: Activity, 
    path: "/admin/monitoring",
    description: "Status do sistema em tempo real"
  },
];

export function AdminSidebar() {
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const { logout } = useAuth();
  const { t } = useLanguage();

  const isActive = (path: string) => {
    if (path === "/admin") {
      return location === "/admin";
    }
    return location === path || location.startsWith(path + "/");
  };
  
  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);
  
  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const sidebar = document.getElementById('admin-mobile-sidebar');
      const menuButton = document.getElementById('admin-mobile-menu-button');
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

  const ExpandedSidebarSection = ({ title, items }: { title: string; items: AdminSidebarItem[] }) => (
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
                  ? "bg-primary text-white shadow-lg"
                  : "hover:bg-gray-700 text-gray-300"
              }`}
              data-testid={`admin-nav-${item.id}`}
            >
              <item.icon className={`w-5 h-5 flex-shrink-0 ${isExpanded ? 'mr-3' : ''} transition-all duration-200`} />
              <span className={`transition-all duration-200 whitespace-nowrap overflow-hidden ${
                isExpanded ? 'opacity-100 translate-x-0 w-auto' : 'opacity-0 -translate-x-2 w-0'
              }`}>
                {item.title}
              </span>
              
              {/* Tooltip for collapsed state */}
              {!isExpanded && (
                <div className="absolute left-full ml-2 px-3 py-2 bg-gray-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap shadow-lg">
                  <div className="font-medium">{item.title}</div>
                  {item.description && (
                    <div className="text-xs text-gray-300 mt-1">{item.description}</div>
                  )}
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
      <div className="flex items-center justify-center mb-8 transition-all duration-200">
        {isExpanded ? (
          <div className="flex items-center space-x-3">
            <img 
              src={logoUrl} 
              alt="NEXTGREEN Logo" 
              className="h-12 w-auto transition-all duration-300 hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="text-white font-bold text-lg">NEXTGREEN</span>
              <span className="text-primary text-xs font-medium">Admin Panel</span>
            </div>
          </div>
        ) : (
          <div className="relative group">
            <Shield className="w-8 h-8 text-primary" />
            <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
              Admin Panel
            </div>
          </div>
        )}
      </div>
      
      {/* Navigation */}
      <nav className="flex-1">
        <ExpandedSidebarSection title="Administração" items={getAdminTools()} />
        <ExpandedSidebarSection title="Sistema" items={getSystemTools()} />
      </nav>
      
      {/* Bottom Section */}
      <div className="pt-6 border-t border-gray-700">
        {/* Language Switcher */}
        <div className={`mb-4 transition-all duration-200 ${
          isExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}>
          <LanguageSwitcher />
        </div>
        
        {/* Settings Button */}
        <button
          onClick={() => setLocation("/admin/system")}
          className={`w-full text-left rounded-lg hover:bg-gray-700 transition-all duration-200 text-gray-400 flex items-center group relative mb-2 ${
            isExpanded ? 'px-3 py-2.5' : 'p-2 justify-center'
          }`}
          data-testid="admin-button-settings"
        >
          <Settings className={`w-5 h-5 flex-shrink-0 ${isExpanded ? 'mr-3' : ''} transition-all duration-200`} />
          <span className={`transition-all duration-200 whitespace-nowrap overflow-hidden ${
            isExpanded ? 'opacity-100 translate-x-0 w-auto' : 'opacity-0 -translate-x-2 w-0'
          }`}>
            Configurações
          </span>
          
          {!isExpanded && (
            <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
              Configurações
            </div>
          )}
        </button>
        
        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className={`w-full text-left rounded-lg hover:bg-red-600/20 transition-all duration-200 text-red-400 flex items-center group relative ${
            isExpanded ? 'px-3 py-2.5' : 'p-2 justify-center'
          }`}
          data-testid="admin-button-logout"
        >
          <LogOut className={`w-5 h-5 flex-shrink-0 ${isExpanded ? 'mr-3' : ''} transition-all duration-200`} />
          <span className={`transition-all duration-200 whitespace-nowrap overflow-hidden ${
            isExpanded ? 'opacity-100 translate-x-0 w-auto' : 'opacity-0 -translate-x-2 w-0'
          }`}>
            Sair
          </span>
          
          {!isExpanded && (
            <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap">
              Sair do Admin
            </div>
          )}
        </button>
      </div>
    </div>
  );

  const MobileSidebarContent = () => (
    <>
      <div className="flex items-center space-x-3 mb-8">
        <img 
          src={logoUrl} 
          alt="NEXTGREEN Logo" 
          className="h-12 w-auto"
        />
        <div className="flex flex-col">
          <span className="text-white font-bold text-lg">NEXTGREEN</span>
          <span className="text-primary text-sm font-medium">Admin Panel</span>
        </div>
      </div>
      
      <nav className="space-y-6">
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Administração
          </h3>
          <ul className="space-y-2">
            {getAdminTools().map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setLocation(item.path)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center ${
                    isActive(item.path)
                      ? "bg-primary text-white"
                      : "hover:bg-gray-700 text-gray-300"
                  }`}
                  data-testid={`admin-nav-${item.id}`}
                >
                  <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                  <div>
                    <div>{item.title}</div>
                    {item.description && (
                      <div className="text-xs text-gray-400 mt-1">{item.description}</div>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
        
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Sistema
          </h3>
          <ul className="space-y-2">
            {getSystemTools().map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setLocation(item.path)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center ${
                    isActive(item.path)
                      ? "bg-primary text-white"
                      : "hover:bg-gray-700 text-gray-300"
                  }`}
                  data-testid={`admin-nav-${item.id}`}
                >
                  <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                  <div>
                    <div>{item.title}</div>
                    {item.description && (
                      <div className="text-xs text-gray-400 mt-1">{item.description}</div>
                    )}
                  </div>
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
          className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-red-600/20 transition-colors text-red-400 flex items-center"
          data-testid="admin-button-logout"
        >
          <LogOut className="w-5 h-5 mr-3 flex-shrink-0" />
          Sair do Admin
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar - Always thin, hover to expand */}
      <div 
        className={`hidden lg:block surface-2 h-screen fixed left-0 top-0 overflow-visible z-30 transition-all duration-300 ease-in-out ${
          isExpanded ? 'w-72' : 'w-16'
        } border-r border-gray-700`}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
      >
        <div className="p-4 h-full overflow-y-auto custom-scrollbar">
          <DesktopSidebarContent />
        </div>
      </div>

      {/* Mobile Menu Button */}
      <Button
        id="admin-mobile-menu-button"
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
        id="admin-mobile-sidebar"
        className={`lg:hidden w-80 surface-2 p-6 h-screen fixed left-0 top-0 overflow-y-auto custom-scrollbar z-50 transform transition-transform duration-300 ease-in-out border-r border-gray-700 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <MobileSidebarContent />
      </div>
    </>
  );
}
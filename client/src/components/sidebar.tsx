import { 
  LayoutDashboard, 
  TrendingUp, 
  Activity, 
  Search, 
  GraduationCap, 
  BookOpen, 
  CreditCard, 
  Settings, 
  LogOut 
} from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { LanguageSwitcher } from "./language-switcher";

interface SidebarItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
}

const tradingTools: SidebarItem[] = [
  { id: "dashboard", title: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { id: "swing", title: "Swing Trading", icon: TrendingUp, path: "/swing-trading" },
  { id: "scalp", title: "Scalp Trading", icon: Activity, path: "/scalp-trading" },
];

const analysisTools: SidebarItem[] = [
  { id: "reviews", title: "Trade Reviews", icon: Search, path: "/trade-reviews" },
  { id: "learning", title: "Learning", icon: GraduationCap, path: "/learning" },
  { id: "journal", title: "Journal", icon: BookOpen, path: "/journal" },
];

const accountTools: SidebarItem[] = [
  { id: "plans", title: "Plans", icon: CreditCard, path: "/plans" },
  { id: "settings", title: "Settings", icon: Settings, path: "/settings" },
];

export function Sidebar() {
  const [location, setLocation] = useLocation();
  const { logout } = useAuth();

  const isActive = (path: string) => location === path;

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

  return (
    <div className="w-64 surface-2 p-6 h-screen fixed left-0 top-0 overflow-y-auto custom-scrollbar">
      <div className="flex items-center space-x-2 mb-8">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-sm font-bold">
          ST
        </div>
        <span className="text-xl font-bold">ScreenTrade</span>
      </div>
      
      <nav className="space-y-6">
        <SidebarSection title="Trading Tools" items={tradingTools} />
        <SidebarSection title="Analysis & Learning" items={analysisTools} />
        <SidebarSection title="Account" items={accountTools} />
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
          Logout
        </button>
      </div>
    </div>
  );
}

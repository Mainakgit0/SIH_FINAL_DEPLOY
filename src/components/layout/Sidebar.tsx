import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  MapPin,
  AlertTriangle,
  FileText,
  Upload,
  Settings,
  Users,
  ChevronLeft,
  ChevronRight,
  Database,
  ClipboardList,
  ScrollText,
  UserCheck,
  UserPlus,
  Brain,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, permission: "canViewDashboard" as const },
  { name: "Sites", href: "/sites", icon: MapPin },
  { name: "Alerts", href: "/alerts", icon: AlertTriangle, badge: 12 },
  { name: "Reports", href: "/reports", icon: FileText, permission: "canViewReports" as const },
  { name: "AI Insights", href: "/ai-insights", icon: Brain, permission: "canViewAIInsights" as const },
  { name: "Public Submissions", href: "/submissions", icon: Upload, badge: 5, permission: "canSubmitData" as const },
  { name: "Submissions", href: "/field-submissions", icon: UserCheck, permission: "canViewFieldSubmissions" as const },
  { name: "Field Personnel Details", href: "/field-personnel", icon: UserPlus, permission: "canManageFieldPersonnel" as const },
  { name: "Allocation", href: "/allocation", icon: ClipboardList, permission: "canAllocate" as const },
];

const adminNavigation = [
  { name: "User Management", href: "/admin/users", icon: Users, permission: "canManageUsers" as const },
  { name: "Site Configuration", href: "/admin/sites", icon: Database, permission: "canManageUsers" as const },
  { name: "Activity Log", href: "/admin/activity-log", icon: ScrollText, permission: "canViewActivityLog" as const },
  { name: "System Settings", href: "/admin/settings", icon: Settings, permission: "canManageUsers" as const },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { permissions } = useAuth();

  const hasPermission = (permission?: keyof NonNullable<typeof permissions>) => {
    if (!permission) return true;
    return permissions?.[permission] ?? false;
  };

  return (
    <aside
      className={cn(
        "bg-sidebar border-r flex flex-col transition-all duration-300 relative",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Collapse Toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 z-10 h-6 w-6 rounded-full border bg-card shadow-sm hover:bg-muted"
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3" />
        ) : (
          <ChevronLeft className="h-3 w-3" />
        )}
      </Button>

      {/* Main Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        <div className={cn("px-3 mb-4", collapsed && "px-0 text-center")}>
          <span className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">
            {collapsed ? "•••" : "Monitoring"}
          </span>
        </div>
        {navigation.filter(item => hasPermission(item.permission)).map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                collapsed && "justify-center px-2"
              )}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1">{item.name}</span>
                  {item.badge && (
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-xs font-medium",
                      isActive
                        ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground"
                        : "bg-status-warning/20 text-status-warning"
                    )}>
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}

        {/* Admin Section */}
        {adminNavigation.some(item => hasPermission(item.permission)) && (
          <>
            <div className={cn("px-3 mt-8 mb-4", collapsed && "px-0 text-center")}>
              <span className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">
                {collapsed ? "•••" : "Administration"}
              </span>
            </div>
            {adminNavigation.filter(item => hasPermission(item.permission)).map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    collapsed && "justify-center px-2"
                  )}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {!collapsed && <span>{item.name}</span>}
                </NavLink>
              );
            })}
          </>
        )}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="p-4 border-t border-sidebar-border">
          <div className="text-xs text-sidebar-foreground/60">
            <p>Last sync: 2 seconds ago</p>
            <p className="mt-1">Version 2.4.1</p>
          </div>
        </div>
      )}
    </aside>
  );
}

import { MapPin, AlertTriangle, Upload, RefreshCw } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { KPICard } from "@/components/dashboard/KPICard";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { MapView } from "@/components/dashboard/MapView";
import { RecentReadingsTable } from "@/components/dashboard/RecentReadingsTable";

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Real-time water level monitoring across India
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Auto-refresh: 30s</span>
            <span className="text-muted-foreground/50">•</span>
            <span>Last updated: Just now</span>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Sites"
            value="1,247"
            subtitle="Across 28 states"
            icon={MapPin}
            trend={{ value: 3.2, label: "vs last month" }}
          />
          <KPICard
            title="Active Alerts"
            value="12"
            subtitle="2 critical, 10 warnings"
            icon={AlertTriangle}
            status="critical"
            trend={{ value: 15, label: "vs yesterday" }}
          />
          <KPICard
            title="Pending Submissions"
            value="47"
            subtitle="Awaiting verification"
            icon={Upload}
            status="warning"
          />
          <KPICard
            title="Last Sync"
            value="2s"
            subtitle="All stations reporting"
            icon={RefreshCw}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Map - Takes 2 columns */}
          <div className="xl:col-span-2 h-[500px]">
            <MapView />
          </div>

          {/* Alerts Panel */}
          <div className="h-[500px]">
            <AlertsPanel />
          </div>
        </div>

        {/* Recent Readings */}
        <RecentReadingsTable />
      </div>
    </DashboardLayout>
  );
}

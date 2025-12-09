import { useState, useEffect } from "react";
import { Clock, User, Database, Shield, RefreshCw, Search, Download } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

interface ActivityLog {
  id: string;
  action: "CREATE" | "UPDATE" | "DELETE" | "LOGIN" | "LOGOUT" | "APPROVE" | "REJECT";
  table_name: string;
  record_id: string | null;
  user_id: string | null;
  user_name: string | null;
  user_role: string | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

const fallbackLogs: ActivityLog[] = [
  { id: "1", action: "LOGIN", table_name: "users", record_id: null, user_id: "1", user_name: "Admin", user_role: "admin", details: { message: "User logged in" }, ip_address: "192.168.1.1", created_at: new Date().toISOString() },
  { id: "2", action: "CREATE", table_name: "sites", record_id: "DEL-001", user_id: "1", user_name: "Admin", user_role: "admin", details: { site_name: "Delhi Railway Bridge" }, ip_address: "192.168.1.1", created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: "3", action: "UPDATE", table_name: "submissions", record_id: "SUB-001", user_id: "2", user_name: "Supervisor", user_role: "supervisor", details: { status: "approved" }, ip_address: "192.168.1.2", created_at: new Date(Date.now() - 7200000).toISOString() },
  { id: "4", action: "CREATE", table_name: "allocations", record_id: "A-001", user_id: "2", user_name: "Supervisor", user_role: "supervisor", details: { person: "Rajesh Kumar" }, ip_address: "192.168.1.2", created_at: new Date(Date.now() - 10800000).toISOString() },
  { id: "5", action: "DELETE", table_name: "alerts", record_id: "ALT-005", user_id: "1", user_name: "Admin", user_role: "admin", details: { reason: "Resolved" }, ip_address: "192.168.1.1", created_at: new Date(Date.now() - 14400000).toISOString() },
];

export default function ActivityLog() {
  const [logs, setLogs] = useState<ActivityLog[]>(fallbackLogs);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [tableFilter, setTableFilter] = useState("all");

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      
      if (!error && data && data.length > 0) {
        setLogs(data as ActivityLog[]);
      }
    } catch (error) {
      console.log('Using fallback logs:', error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadLogs();
    
    // Set up real-time subscription
    const channel = supabase
      .channel('activity_logs_changes')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'activity_logs' },
        (payload) => {
          setLogs(prev => [payload.new as ActivityLog, ...prev].slice(0, 100));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      (log.user_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
      (log.table_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
      (log.record_id?.toLowerCase() || '').includes(search.toLowerCase());
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    const matchesTable = tableFilter === "all" || log.table_name === tableFilter;
    return matchesSearch && matchesAction && matchesTable;
  });

  const getActionBadge = (action: ActivityLog["action"]) => {
    const styles: Record<string, string> = {
      CREATE: "bg-green-100 text-green-700",
      UPDATE: "bg-blue-100 text-blue-700",
      DELETE: "bg-red-100 text-red-700",
      LOGIN: "bg-purple-100 text-purple-700",
      LOGOUT: "bg-gray-100 text-gray-700",
      APPROVE: "bg-emerald-100 text-emerald-700",
      REJECT: "bg-orange-100 text-orange-700",
    };
    return <Badge className={cn("font-mono text-xs", styles[action])}>{action}</Badge>;
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const formatDetails = (details: Record<string, unknown> | null) => {
    if (!details) return '-';
    try {
      const entries = Object.entries(details).slice(0, 3);
      return entries.map(([k, v]) => `${k}: ${String(v).substring(0, 30)}`).join(', ');
    } catch {
      return '-';
    }
  };

  const exportToCSV = () => {
    // CSV headers
    const headers = ['Timestamp', 'Action', 'Table', 'Record ID', 'User Name', 'User Role', 'Details'];
    
    // Convert logs to CSV rows
    const rows = filteredLogs.map(log => [
      new Date(log.created_at).toLocaleString(),
      log.action,
      log.table_name,
      log.record_id || '',
      log.user_name || 'System',
      log.user_role || '',
      log.details ? JSON.stringify(log.details).replace(/"/g, '""') : ''
    ]);
    
    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `activity_log_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">Activity Log</h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Secure audit trail of all system activities (Read-Only)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Real-time
            </Badge>
            <Button variant="outline" size="sm" onClick={loadLogs} disabled={isLoading}>
              <RefreshCw className={cn("w-4 h-4 mr-2", isLoading && "animate-spin")} />
              Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={exportToCSV}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
          <Shield className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">Secure Audit Log</p>
            <p className="text-xs text-amber-700 mt-1">
              This log is read-only and cannot be modified. All database operations are automatically recorded for security and compliance purposes.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="data-card p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by user, table, or record ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="CREATE">Create</SelectItem>
                <SelectItem value="UPDATE">Update</SelectItem>
                <SelectItem value="DELETE">Delete</SelectItem>
                <SelectItem value="LOGIN">Login</SelectItem>
                <SelectItem value="APPROVE">Approve</SelectItem>
                <SelectItem value="REJECT">Reject</SelectItem>
              </SelectContent>
            </Select>
            <Select value={tableFilter} onValueChange={setTableFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Table" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tables</SelectItem>
                <SelectItem value="users">Users</SelectItem>
                <SelectItem value="sites">Sites</SelectItem>
                <SelectItem value="readings">Readings</SelectItem>
                <SelectItem value="submissions">Submissions</SelectItem>
                <SelectItem value="allocations">Allocations</SelectItem>
                <SelectItem value="alerts">Alerts</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Activity Log Table */}
        <div className="data-card overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-muted-foreground" />
              <h2 className="font-semibold">Recent Activities</h2>
            </div>
            <span className="text-xs text-muted-foreground">{filteredLogs.length} entries</span>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Table</th>
                  <th>Record ID</th>
                  <th>User</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log, index) => (
                  <tr
                    key={log.id}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 20}ms`, opacity: 0 }}
                  >
                    <td>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        <span>{formatTime(log.created_at)}</span>
                      </div>
                    </td>
                    <td>{getActionBadge(log.action)}</td>
                    <td>
                      <span className="font-mono text-xs bg-muted px-2 py-1 rounded">
                        {log.table_name}
                      </span>
                    </td>
                    <td className="font-mono text-xs">{log.record_id || '-'}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-3 h-3 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{log.user_name || 'System'}</p>
                          <p className="text-xs text-muted-foreground">{log.user_role || '-'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[200px]">
                      <p className="text-xs text-muted-foreground truncate">
                        {formatDetails(log.details)}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

import { useState } from "react";
import { Calendar, Download, Filter, FileText, ChevronDown, Search } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface ReportRow {
  id: string;
  siteId: string;
  siteName: string;
  river: string;
  state: string;
  date: string;
  time: string;
  level: number;
  status: "normal" | "warning" | "critical";
  source: "sensor" | "manual" | "public";
}

const mockReports: ReportRow[] = [
  { id: "1", siteId: "DEL-001", siteName: "Delhi Railway Bridge", river: "Yamuna", state: "Delhi", date: "2024-01-15", time: "22:45", level: 207.35, status: "critical", source: "sensor" },
  { id: "2", siteId: "VAR-001", siteName: "Varanasi", river: "Ganga", state: "Uttar Pradesh", date: "2024-01-15", time: "22:30", level: 65.23, status: "warning", source: "sensor" },
  { id: "3", siteId: "GUW-001", siteName: "Guwahati", river: "Brahmaputra", state: "Assam", date: "2024-01-15", time: "22:15", level: 48.92, status: "normal", source: "sensor" },
  { id: "4", siteId: "CUT-001", siteName: "Cuttack", river: "Mahanadi", state: "Odisha", date: "2024-01-15", time: "22:00", level: 27.81, status: "critical", source: "sensor" },
  { id: "5", siteId: "BHR-001", siteName: "Bharuch", river: "Narmada", state: "Gujarat", date: "2024-01-15", time: "21:45", level: 12.84, status: "warning", source: "manual" },
  { id: "6", siteId: "LDH-001", siteName: "Ludhiana", river: "Sutlej", state: "Punjab", date: "2024-01-15", time: "21:30", level: 22.15, status: "normal", source: "sensor" },
  { id: "7", siteId: "NSK-001", siteName: "Nasik", river: "Godavari", state: "Maharashtra", date: "2024-01-15", time: "21:15", level: 32.10, status: "normal", source: "sensor" },
  { id: "8", siteId: "TRC-001", siteName: "Trichy", river: "Cauvery", state: "Tamil Nadu", date: "2024-01-15", time: "21:00", level: 28.44, status: "normal", source: "public" },
  { id: "9", siteId: "SRT-001", siteName: "Surat", river: "Tapi", state: "Gujarat", date: "2024-01-15", time: "20:45", level: 8.92, status: "normal", source: "sensor" },
  { id: "10", siteId: "PAT-001", siteName: "Patna", river: "Ganga", state: "Bihar", date: "2024-01-15", time: "20:30", level: 44.21, status: "normal", source: "sensor" },
];

export default function Reports() {
  const [dateFrom, setDateFrom] = useState<Date>();
  const [dateTo, setDateTo] = useState<Date>();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");

  const filteredReports = mockReports.filter((report) => {
    const matchesSearch =
      report.siteName.toLowerCase().includes(search.toLowerCase()) ||
      report.siteId.toLowerCase().includes(search.toLowerCase()) ||
      report.river.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || report.status === statusFilter;
    const matchesSource = sourceFilter === "all" || report.source === sourceFilter;
    return matchesSearch && matchesStatus && matchesSource;
  });

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Reports</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Generate and export historical water level data
            </p>
          </div>
          <Button className="gap-2">
            <Download className="w-4 h-4" />
            Export to CSV
          </Button>
        </div>

        {/* Filters */}
        <div className="data-card p-4 space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Filter className="w-4 h-4" />
            Advanced Filters
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="lg:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by site, river, or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Date From */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("justify-start text-left font-normal", !dateFrom && "text-muted-foreground")}>
                  <Calendar className="mr-2 h-4 w-4" />
                  {dateFrom ? format(dateFrom, "PPP") : "From date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent mode="single" selected={dateFrom} onSelect={setDateFrom} />
              </PopoverContent>
            </Popover>

            {/* Date To */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("justify-start text-left font-normal", !dateTo && "text-muted-foreground")}>
                  <Calendar className="mr-2 h-4 w-4" />
                  {dateTo ? format(dateTo, "PPP") : "To date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent mode="single" selected={dateTo} onSelect={setDateTo} />
              </PopoverContent>
            </Popover>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-4">
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Data Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="sensor">Sensor</SelectItem>
                <SelectItem value="manual">Manual</SelectItem>
                <SelectItem value="public">Public</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" size="sm">
              Clear Filters
            </Button>
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium text-foreground">{filteredReports.length}</span> of {mockReports.length} records
          </p>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <Select defaultValue="time">
              <SelectTrigger className="w-[140px] h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="time">Time (Latest)</SelectItem>
                <SelectItem value="level">Water Level</SelectItem>
                <SelectItem value="site">Site Name</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Table */}
        <div className="data-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Site ID</th>
                  <th>Site Name</th>
                  <th>River</th>
                  <th>State</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th className="text-right">Level (m)</th>
                  <th className="text-center">Status</th>
                  <th className="text-center">Source</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((report, index) => (
                  <tr
                    key={report.id}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 30}ms`, opacity: 0 }}
                  >
                    <td className="font-mono text-xs">{report.siteId}</td>
                    <td className="font-medium">{report.siteName}</td>
                    <td>{report.river}</td>
                    <td>{report.state}</td>
                    <td className="font-mono text-xs">{report.date}</td>
                    <td className="font-mono text-xs">{report.time}</td>
                    <td className="text-right font-mono font-medium">{report.level.toFixed(2)}</td>
                    <td className="text-center">
                      <span className={cn(
                        "status-badge",
                        report.status === "critical" ? "status-critical" :
                        report.status === "warning" ? "status-warning" : "status-normal"
                      )}>
                        {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                      </span>
                    </td>
                    <td className="text-center">
                      <span className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground">
                        {report.source.charAt(0).toUpperCase() + report.source.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page 1 of 10
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled>Previous</Button>
            <Button variant="outline" size="sm">Next</Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

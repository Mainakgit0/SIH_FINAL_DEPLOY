import { useState } from "react";
import { Calendar, Download, Filter, FileText, Search, BarChart3, PieChart } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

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

  // Export to CSV function
  const exportToCSV = () => {
    // CSV headers
    const headers = ['Site ID', 'Site Name', 'River', 'State', 'Date', 'Time', 'Level (m)', 'Status', 'Source'];
    
    // Convert data to CSV rows
    const csvRows = [
      headers.join(','),
      ...filteredReports.map(report => [
        report.siteId,
        `"${report.siteName}"`, // Wrap in quotes to handle commas in names
        report.river,
        report.state,
        report.date,
        report.time,
        report.level.toFixed(2),
        report.status,
        report.source
      ].join(','))
    ];
    
    // Create CSV content
    const csvContent = csvRows.join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `water-monitoring-report-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Prepare data for charts
  
  // Line Chart Data - Water Level Trend Over Time
  const trendData = mockReports
    .sort((a, b) => a.time.localeCompare(b.time))
    .map(report => ({
      time: report.time,
      level: report.level,
      site: report.siteName.split(' ')[0]
    }));

  // Bar Chart Data - Average Water Levels by River
  const riverData = mockReports.reduce((acc, report) => {
    const existing = acc.find(item => item.river === report.river);
    if (existing) {
      existing.avgLevel = (existing.avgLevel * existing.count + report.level) / (existing.count + 1);
      existing.count += 1;
    } else {
      acc.push({ river: report.river, avgLevel: report.level, count: 1 });
    }
    return acc;
  }, [] as { river: string; avgLevel: number; count: number }[]);

  // Pie Chart Data - Status Distribution
  const statusData = [
    { name: 'Normal', value: mockReports.filter(r => r.status === 'normal').length, color: 'hsl(var(--status-normal))' },
    { name: 'Warning', value: mockReports.filter(r => r.status === 'warning').length, color: 'hsl(var(--status-warning))' },
    { name: 'Critical', value: mockReports.filter(r => r.status === 'critical').length, color: 'hsl(var(--status-critical))' },
  ];

  // Donut Chart Data - Data Source Distribution
  const sourceData = [
    { name: 'Sensor', value: mockReports.filter(r => r.source === 'sensor').length, color: '#3b82f6' },
    { name: 'Manual', value: mockReports.filter(r => r.source === 'manual').length, color: '#8b5cf6' },
    { name: 'Public', value: mockReports.filter(r => r.source === 'public').length, color: '#10b981' },
  ];

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Data visualization and historical water level reports
            </p>
          </div>
          <Button className="gap-2" onClick={exportToCSV}>
            <Download className="w-4 h-4" />
            Export to CSV
          </Button>
        </div>

        {/* Tabs for Data View and Visualizations */}
        <Tabs defaultValue="visualizations" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="visualizations" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              Data Visualizations
            </TabsTrigger>
            <TabsTrigger value="table" className="gap-2">
              <FileText className="w-4 h-4" />
              Data Table
            </TabsTrigger>
          </TabsList>

          {/* Visualizations Tab */}
          <TabsContent value="visualizations" className="space-y-6 mt-6">
            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Line Chart - Water Level Trend Over Time */}
              <div className="data-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                  </svg>
                  <h3 className="font-semibold text-lg">Water Level Trend Over Time</h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="time" 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      label={{ value: 'Water Level (m)', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                      formatter={(value: number) => [`${value.toFixed(2)} m`, 'Level']}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="level" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Bar Chart - Average Water Levels by River */}
              <div className="data-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-lg">Average Water Levels by River</h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={riverData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="river" 
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      label={{ value: 'Water Level (m)', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                      formatter={(value: number) => [`${value.toFixed(2)} m`, 'Avg Level']}
                    />
                    <Bar dataKey="avgLevel" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Pie Chart - Status Distribution */}
              <div className="data-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <PieChart className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-lg">Status Distribution</h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>

              {/* Donut Chart - Data Source Distribution */}
              <div className="data-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <PieChart className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-lg">Data Source Distribution (Donut)</h3>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={sourceData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {sourceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TabsContent>

          {/* Table Tab */}
          <TabsContent value="table" className="space-y-6 mt-6">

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
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

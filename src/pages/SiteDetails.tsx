import { ArrowLeft, MapPin, User, Clock, Camera, Download, TrendingUp, AlertTriangle } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

const mockChartData = [
  { time: "00:00", level: 204.2 },
  { time: "02:00", level: 204.5 },
  { time: "04:00", level: 204.8 },
  { time: "06:00", level: 205.1 },
  { time: "08:00", level: 205.6 },
  { time: "10:00", level: 206.0 },
  { time: "12:00", level: 206.4 },
  { time: "14:00", level: 206.8 },
  { time: "16:00", level: 207.0 },
  { time: "18:00", level: 207.2 },
  { time: "20:00", level: 207.35 },
  { time: "22:00", level: 207.35 },
];

const mockReadingsLog = [
  { time: "22:45", level: 207.35, change: "+0.15", verified: true },
  { time: "22:30", level: 207.20, change: "+0.10", verified: true },
  { time: "22:15", level: 207.10, change: "+0.08", verified: true },
  { time: "22:00", level: 207.02, change: "+0.12", verified: true },
  { time: "21:45", level: 206.90, change: "+0.15", verified: true },
  { time: "21:30", level: 206.75, change: "+0.10", verified: true },
  { time: "21:15", level: 206.65, change: "+0.08", verified: false },
  { time: "21:00", level: 206.57, change: "+0.07", verified: true },
];

export default function SiteDetails() {
  const { id } = useParams();

  const site = {
    id: "DEL-001",
    name: "Delhi Railway Bridge",
    river: "Yamuna",
    state: "Delhi",
    district: "Central Delhi",
    status: "critical" as const,
    level: 207.35,
    dangerLevel: 206.0,
    warningLevel: 204.5,
    lastUpdate: "2 min ago",
    operator: "CWPRS",
    operatorContact: "+91 98765 43210",
    coordinates: { lat: 28.6566, lng: 77.2215 },
    installDate: "March 2019",
    sensorType: "Ultrasonic Level Sensor",
    dataFrequency: "15 min intervals",
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Back Navigation */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/sites" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Sites
            </Link>
          </Button>
        </div>

        {/* Site Header */}
        <div className="data-card p-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div
                  className={cn(
                    "w-4 h-4 rounded-full animate-pulse",
                    site.status === "critical" ? "bg-status-critical" : "bg-status-normal"
                  )}
                />
                <span className="text-sm font-mono text-muted-foreground">{site.id}</span>
                <span
                  className={cn(
                    "status-badge",
                    site.status === "critical" ? "status-critical" : "status-normal"
                  )}
                >
                  {site.status === "critical" ? "Critical" : "Normal"}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">{site.name}</h1>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>{site.river} River, {site.district}, {site.state}</span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Current Level</p>
                <p className="text-4xl font-bold text-status-critical">{site.level}m</p>
              </div>
              <div className="flex items-center gap-2 text-sm text-status-critical">
                <AlertTriangle className="w-4 h-4" />
                <span>Exceeds danger mark by {(site.level - site.dangerLevel).toFixed(2)}m</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Column - Details */}
          <div className="space-y-6">
            {/* Site Information */}
            <div className="data-card p-5">
              <h3 className="font-semibold mb-4">Site Information</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">River Basin</dt>
                  <dd className="font-medium">{site.river}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">State</dt>
                  <dd className="font-medium">{site.state}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">District</dt>
                  <dd className="font-medium">{site.district}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Coordinates</dt>
                  <dd className="font-mono text-xs">{site.coordinates.lat}°N, {site.coordinates.lng}°E</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Warning Level</dt>
                  <dd className="font-medium text-status-warning">{site.warningLevel}m</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Danger Level</dt>
                  <dd className="font-medium text-status-critical">{site.dangerLevel}m</dd>
                </div>
              </dl>
            </div>

            {/* Operator Info */}
            <div className="data-card p-5">
              <h3 className="font-semibold mb-4">Operator Details</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Organization</dt>
                  <dd className="font-medium">{site.operator}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Contact</dt>
                  <dd className="font-mono text-xs">{site.operatorContact}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Install Date</dt>
                  <dd className="font-medium">{site.installDate}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Sensor Type</dt>
                  <dd className="font-medium">{site.sensorType}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Data Frequency</dt>
                  <dd className="font-medium">{site.dataFrequency}</dd>
                </div>
              </dl>
            </div>

            {/* Mini Map */}
            <div className="data-card p-5">
              <h3 className="font-semibold mb-4">Location Preview</h3>
              <div className="aspect-video bg-surface-sunken rounded-lg flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">Map preview</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Charts & Data */}
          <div className="xl:col-span-2 space-y-6">
            {/* Chart */}
            <div className="data-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Water Level Trend</h3>
                <Tabs defaultValue="24h" className="w-auto">
                  <TabsList className="h-8">
                    <TabsTrigger value="1h" className="text-xs px-3">1H</TabsTrigger>
                    <TabsTrigger value="6h" className="text-xs px-3">6H</TabsTrigger>
                    <TabsTrigger value="24h" className="text-xs px-3">24H</TabsTrigger>
                    <TabsTrigger value="7d" className="text-xs px-3">7D</TabsTrigger>
                    <TabsTrigger value="30d" className="text-xs px-3">30D</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockChartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="time" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis domain={[203, 208]} className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                      }}
                    />
                    <ReferenceLine y={site.dangerLevel} stroke="hsl(var(--status-critical))" strokeDasharray="5 5" label={{ value: 'Danger', position: 'right', fill: 'hsl(var(--status-critical))', fontSize: 10 }} />
                    <ReferenceLine y={site.warningLevel} stroke="hsl(var(--status-warning))" strokeDasharray="5 5" label={{ value: 'Warning', position: 'right', fill: 'hsl(var(--status-warning))', fontSize: 10 }} />
                    <Line
                      type="monotone"
                      dataKey="level"
                      stroke="hsl(var(--chart-primary))"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: 'hsl(var(--chart-primary))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Readings Log */}
            <div className="data-card overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-semibold">Recent Readings</h3>
                <Button variant="outline" size="sm" className="gap-2 text-xs">
                  <Download className="w-3 h-3" />
                  Export
                </Button>
              </div>
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th className="text-right">Level (m)</th>
                      <th className="text-right">Change</th>
                      <th className="text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockReadingsLog.map((reading, index) => (
                      <tr key={index}>
                        <td className="font-mono text-xs">{reading.time}</td>
                        <td className="text-right font-mono font-medium">{reading.level}</td>
                        <td className="text-right text-status-critical text-xs">{reading.change}</td>
                        <td className="text-center">
                          {reading.verified ? (
                            <span className="status-badge status-normal">Verified</span>
                          ) : (
                            <span className="status-badge status-warning">Pending</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Photo Verification */}
            <div className="data-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Photo Verification</h3>
                <Button variant="outline" size="sm" className="gap-2 text-xs">
                  <Camera className="w-3 h-3" />
                  View All
                </Button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="aspect-video bg-surface-sunken rounded-lg flex items-center justify-center"
                  >
                    <Camera className="w-6 h-6 text-muted-foreground/50" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

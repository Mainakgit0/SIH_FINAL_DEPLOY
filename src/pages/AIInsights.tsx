import { useState, useEffect } from "react";
import { Brain, RefreshCw, TrendingUp, Loader2, Sparkles } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { generateWaterInsights, predictWaterLevels } from "@/lib/gemini";
import { supabase } from "@/lib/supabase";

interface Site {
  id: string;
  name: string;
  warning_level: number;
  danger_level: number;
}

interface Reading {
  date: string;
  level: number;
}

interface ChartData {
  date: string;
  actual?: number;
  predicted?: number;
}

export default function AIInsights() {
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState<string>("");
  const [insights, setInsights] = useState<string>("");
  const [predictions, setPredictions] = useState<{ date: string; predicted: number }[]>([]);
  const [historicalData, setHistoricalData] = useState<Reading[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [loadingPredictions, setLoadingPredictions] = useState(false);
  const [selectedSiteDetails, setSelectedSiteDetails] = useState<Site | null>(null);

  // Load sites on mount
  useEffect(() => {
    loadSites();
  }, []);

  // Load historical data when site changes
  useEffect(() => {
    if (selectedSite) {
      loadHistoricalData(selectedSite);
      const site = sites.find(s => s.id === selectedSite);
      setSelectedSiteDetails(site || null);
    }
  }, [selectedSite, sites]);

  // Combine historical and predicted data for chart
  useEffect(() => {
    const combined: ChartData[] = [
      ...historicalData.map(d => ({ date: d.date, actual: d.level })),
      ...predictions.map(p => ({ date: p.date, predicted: p.predicted }))
    ];
    setChartData(combined);
  }, [historicalData, predictions]);

  const loadSites = async () => {
    try {
      const { data, error } = await supabase.from('sites').select('site_id, name, warning_level, danger_level');
      if (error) throw error;
      const mapped = (data || []).map(s => ({
        id: s.site_id,
        name: s.name,
        warning_level: s.warning_level,
        danger_level: s.danger_level
      }));
      setSites(mapped);
      if (mapped.length > 0) {
        setSelectedSite(mapped[0].id);
      }
    } catch (error) {
      console.error('Error loading sites:', error);
      // Fallback mock data
      const mockSites = [
        { id: 'DEL-001', name: 'Delhi Railway Bridge', warning_level: 204, danger_level: 207 },
        { id: 'VAR-001', name: 'Varanasi', warning_level: 60, danger_level: 65 },
        { id: 'GUW-001', name: 'Guwahati', warning_level: 45, danger_level: 50 },
      ];
      setSites(mockSites);
      setSelectedSite(mockSites[0].id);
    }
  };

  const loadHistoricalData = async (siteId: string) => {
    try {
      const { data, error } = await supabase
        .from('readings')
        .select('recorded_at, level')
        .eq('site_id', siteId)
        .order('recorded_at', { ascending: true })
        .limit(30);
      
      if (error) throw error;
      
      const readings = (data || []).map(r => ({
        date: new Date(r.recorded_at).toISOString().split('T')[0],
        level: r.level
      }));
      setHistoricalData(readings.length > 0 ? readings : generateMockData());
    } catch (error) {
      console.error('Error loading historical data:', error);
      setHistoricalData(generateMockData());
    }
  };

  const generateMockData = (): Reading[] => {
    const mockData: Reading[] = [];
    for (let i = 14; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      mockData.push({
        date: date.toISOString().split('T')[0],
        level: 45 + Math.random() * 20
      });
    }
    return mockData;
  };

  const handleGenerateInsights = async () => {
    setLoadingInsights(true);
    try {
      const siteData = sites.map(site => ({
        siteName: site.name,
        currentLevel: historicalData[historicalData.length - 1]?.level || 50,
        warningLevel: site.warning_level,
        dangerLevel: site.danger_level,
        historicalData: historicalData
      }));
      
      const result = await generateWaterInsights(siteData);
      setInsights(result);
    } catch (error) {
      console.error('Error generating insights:', error);
      setInsights('Failed to generate insights. Please try again.');
    } finally {
      setLoadingInsights(false);
    }
  };

  const handleGeneratePredictions = async () => {
    if (!selectedSite) return;
    
    setLoadingPredictions(true);
    try {
      const siteName = sites.find(s => s.id === selectedSite)?.name || 'Unknown Site';
      const result = await predictWaterLevels(siteName, historicalData);
      setPredictions(result);
    } catch (error) {
      console.error('Error generating predictions:', error);
    } finally {
      setLoadingPredictions(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Brain className="w-7 h-7 text-primary" />
              AI-Powered Insights
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              AI-generated analysis and water level predictions powered by Gemini
            </p>
          </div>
          <Select value={selectedSite} onValueChange={setSelectedSite}>
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Select a site" />
            </SelectTrigger>
            <SelectContent>
              {sites.map(site => (
                <SelectItem key={site.id} value={site.id}>{site.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* AI Insights Section */}
        <div className="data-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">AI-Generated Insights</h2>
            </div>
            <Button onClick={handleGenerateInsights} disabled={loadingInsights} className="gap-2">
              {loadingInsights ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Generate Insights
            </Button>
          </div>
          
          <div className="bg-muted/50 rounded-lg p-4 min-h-[200px]">
            {loadingInsights ? (
              <div className="flex items-center justify-center h-[200px]">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                  <p className="mt-2 text-sm text-muted-foreground">Analyzing water data...</p>
                </div>
              </div>
            ) : insights ? (
              <div className="prose prose-sm max-w-none dark:prose-invert">
                {insights.split('\n').map((paragraph, idx) => (
                  <p key={idx} className="mb-3 text-foreground leading-relaxed">{paragraph}</p>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-[200px] text-muted-foreground">
                <p>Click "Generate Insights" to get AI-powered analysis of water monitoring data</p>
              </div>
            )}
          </div>
        </div>

        {/* Water Level Prediction Chart */}
        <div className="data-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">Water Level Prediction</h2>
            </div>
            <Button onClick={handleGeneratePredictions} disabled={loadingPredictions || !selectedSite} className="gap-2">
              {loadingPredictions ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Generate Predictions
            </Button>
          </div>

          <div className="h-[400px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="date" 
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
                    formatter={(value: number, name: string) => [
                      `${value?.toFixed(2)} m`, 
                      name === 'actual' ? 'Historical' : 'Predicted'
                    ]}
                  />
                  <Legend />
                  
                  {/* Warning Level Reference Line */}
                  {selectedSiteDetails && (
                    <ReferenceLine 
                      y={selectedSiteDetails.warning_level} 
                      stroke="hsl(var(--status-warning))" 
                      strokeDasharray="5 5"
                      label={{ value: 'Warning', fill: 'hsl(var(--status-warning))', fontSize: 12 }}
                    />
                  )}
                  
                  {/* Danger Level Reference Line */}
                  {selectedSiteDetails && (
                    <ReferenceLine 
                      y={selectedSiteDetails.danger_level} 
                      stroke="hsl(var(--status-critical))" 
                      strokeDasharray="5 5"
                      label={{ value: 'Danger', fill: 'hsl(var(--status-critical))', fontSize: 12 }}
                    />
                  )}
                  
                  {/* Historical Data Line */}
                  <Line 
                    type="monotone" 
                    dataKey="actual" 
                    name="Historical"
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))', r: 3 }}
                    connectNulls={false}
                  />
                  
                  {/* Predicted Data Line */}
                  <Line 
                    type="monotone" 
                    dataKey="predicted" 
                    name="Predicted"
                    stroke="#10b981" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={{ fill: '#10b981', r: 4 }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Select a site to view historical data and generate predictions</p>
              </div>
            )}
          </div>

          {/* Legend Info */}
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-primary"></div>
              <span className="text-muted-foreground">Historical Data</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-[#10b981]" style={{ borderStyle: 'dashed' }}></div>
              <span className="text-muted-foreground">AI Predicted (7 days)</span>
            </div>
            {selectedSiteDetails && (
              <>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-0.5 bg-[hsl(var(--status-warning))]" style={{ borderStyle: 'dashed' }}></div>
                  <span className="text-muted-foreground">Warning Level ({selectedSiteDetails.warning_level}m)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-0.5 bg-[hsl(var(--status-critical))]" style={{ borderStyle: 'dashed' }}></div>
                  <span className="text-muted-foreground">Danger Level ({selectedSiteDetails.danger_level}m)</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

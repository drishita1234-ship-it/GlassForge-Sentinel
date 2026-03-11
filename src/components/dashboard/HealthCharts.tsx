"use client";

import { useMemo } from "react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, ComposedChart, Scatter
} from "recharts";
import { Roller } from "@/lib/mock-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface HealthChartsProps {
  roller: Roller;
}

// Custom tooltip renderer for futuristic data breakdown
const CustomTooltip = ({ active, payload, label, unit = "" }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#020617]/90 border border-white/10 p-3 rounded backdrop-blur-md shadow-xl">
        <p className="text-[10px] text-muted-foreground font-mono mb-1">T-MINUS: {label}s</p>
        {payload.map((entry: any, index: number) => (
          <div key={`item-${index}`} className="flex items-center gap-3 justify-between mb-1">
            <span className="text-[10px] uppercase font-headline tracking-widest" style={{ color: entry.color }}>
              {entry.name}:
            </span>
            <span className="text-xs font-mono font-bold text-white">
              {entry.value !== undefined ? Number(entry.value).toFixed(2) : "N/A"}{unit}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function HealthCharts({ roller }: HealthChartsProps) {
  // Generate unified payload stream map for Recharts
  const chartData = useMemo(() => {
    // We assume an array length of 7 based on our generator
    return roller.temperature.map((temp, i) => {
      const vib = roller.vibration[i];
      const speed = roller.speed[i];
      const wear = i > 0 ? roller.speed[i] * 0.0001 : 0.02; // Mock wear accumulation for chart history

      // Anomaly detection: if vib is suddenly very high
      const isAnomaly = vib > 0.6;
      
      // Calculate a rough historical Health Score for the line chart
      const healthBaseline = 100;
      const tempPenalty = Math.max(0, (temp - 450) / 2);
      const vibPenalty = Math.max(0, (vib - 0.2) * 50);
      const healthScore = Math.max(0, Math.min(100, healthBaseline - tempPenalty - vibPenalty));

      return {
        time: `-${(6 - i) * 3}`, // e.g. -18s, -15s ... 0s
        temp: temp,
        vib: vib,
        speed: speed,
        wear: wear + (i * 0.02), // Accumulate mock wear slightly over the 7 ticks for slope
        rul: Math.max(0, roller.rul + ((6 - i) * 5)), // Simulate RUL dropping toward current
        anomalyDot: isAnomaly ? vib : null, // Used for Scatter overlay highlighting
        healthScore: healthScore
      };
    });
  }, [roller]);

  // Derived predictive values for overlaying thresholds
  const predictedFailureTemp = 500;
  const dataWithThresholds = chartData.map(d => ({
    ...d,
    tempThreshold: predictedFailureTemp,
    wearProjection: d.wear * 1.5 // Just a visual offset showing the ML predicted trajectory curve
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Thermal Degradation Curve */}
        <Card className="glass-card border-white/5 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-[0.2em] font-headline text-orange-500">Thermal Degradation Curve</CardTitle>
          </CardHeader>
          <CardContent className="h-[200px] p-0 pb-4 pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={dataWithThresholds}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="time" stroke="#ffffff40" fontSize={10} tickMargin={8} />
                <YAxis domain={['auto', 'auto']} stroke="#ffffff40" fontSize={10} width={40} />
                <Tooltip content={<CustomTooltip unit="°C" />} />
                <Line type="monotone" dataKey="temp" name="Temperature" stroke="#f97316" strokeWidth={2} dot={{ r: 2, fill: "#f97316" }} activeDot={{ r: 6, fill: "#ea580c" }} />
                <Line type="dashed" dataKey="tempThreshold" name="Failure Threshold" stroke="#ef4444" strokeWidth={1} strokeDasharray="5 5" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 2. Vibration Anomaly Map */}
        <Card className="glass-card border-white/5 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-[0.2em] font-headline text-yellow-500">Vibration Anomaly Map</CardTitle>
          </CardHeader>
          <CardContent className="h-[200px] p-0 pb-4 pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="time" stroke="#ffffff40" fontSize={10} tickMargin={8} />
                <YAxis domain={[0, 1.2]} stroke="#ffffff40" fontSize={10} width={40} />
                <Tooltip content={<CustomTooltip unit="g" />} />
                <Line type="stepAfter" dataKey="vib" name="Vibration" stroke="#EAB308" strokeWidth={2} dot={false} />
                {/* Glowing red markers mapped independently for anomalies */}
                <Scatter dataKey="anomalyDot" name="Isolation Forest Anomaly" fill="#ef4444" className="filter drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 3. Wear Progression Graph */}
        <Card className="glass-card border-white/5 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-[0.2em] font-headline text-emerald-500">Wear Progression</CardTitle>
          </CardHeader>
          <CardContent className="h-[160px] p-0 pb-4 pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataWithThresholds}>
                <defs>
                  <linearGradient id="colorWear" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="time" hide />
                <YAxis domain={[0, 'auto']} hide />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="wear" name="Current Wear" stroke="#10b981" fillOpacity={1} fill="url(#colorWear)" />
                <Line type="monotone" dataKey="wearProjection" name="ML Projected Trend" stroke="#059669" strokeDasharray="3 3" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 4. RUL Forecast Timeline */}
        <Card className="glass-card border-white/5 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-[0.2em] font-headline text-blue-500">RUL Forecast</CardTitle>
          </CardHeader>
          <CardContent className="h-[160px] p-0 pb-4 pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                 <defs>
                  <linearGradient id="colorRUL" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="time" hide />
                <YAxis domain={['auto', 'auto']} hide />
                <Tooltip content={<CustomTooltip unit=" Hrs" />} />
                <Area type="monotone" dataKey="rul" name="Remaining Useful Life" stroke="#3b82f6" fill="url(#colorRUL)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 5. Reliability Index Evolution */}
        <Card className="glass-card border-white/5 bg-black/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase tracking-[0.2em] font-headline text-purple-500">Reliability Index</CardTitle>
          </CardHeader>
          <CardContent className="h-[160px] p-0 pb-4 pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="time" hide />
                <YAxis domain={[0, 100]} hide />
                <Tooltip content={<CustomTooltip unit="%" />} />
                <Line type="monotone" dataKey="healthScore" name="System Health Score" stroke="#a855f7" strokeWidth={2} dot={{ fill: '#a855f7', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

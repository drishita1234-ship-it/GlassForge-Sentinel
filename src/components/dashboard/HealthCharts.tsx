
"use client";

import { useMemo } from "react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line 
} from "recharts";
import { Roller } from "@/lib/mock-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface HealthChartsProps {
  roller: Roller;
}

export function HealthCharts({ roller }: HealthChartsProps) {
  const chartData = useMemo(() => {
    return roller.temperature.map((temp, i) => ({
      time: i,
      temp: temp,
      vib: roller.vibration[i],
      speed: roller.speed[i]
    }));
  }, [roller]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="glass-card border-white/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs uppercase tracking-[0.2em] font-headline text-primary">Thermal Baseline</CardTitle>
        </CardHeader>
        <CardContent className="h-[200px] p-0 pb-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="time" hide />
              <YAxis domain={['auto', 'auto']} hide />
              <Tooltip 
                contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', fontSize: '10px' }}
                itemStyle={{ color: '#0EA5E9' }}
              />
              <Area type="monotone" dataKey="temp" stroke="#0EA5E9" fillOpacity={1} fill="url(#colorTemp)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="glass-card border-white/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs uppercase tracking-[0.2em] font-headline text-yellow-500">Oscillation Matrix</CardTitle>
        </CardHeader>
        <CardContent className="h-[200px] p-0 pb-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="time" hide />
              <YAxis domain={['auto', 'auto']} hide />
              <Tooltip 
                contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', fontSize: '10px' }}
                itemStyle={{ color: '#EAB308' }}
              />
              <Line type="stepAfter" dataKey="vib" stroke="#EAB308" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="glass-card border-white/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs uppercase tracking-[0.2em] font-headline text-green-500">Velocity Flux</CardTitle>
        </CardHeader>
        <CardContent className="h-[200px] p-0 pb-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorSpeed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="time" hide />
              <YAxis domain={['auto', 'auto']} hide />
              <Tooltip 
                contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', fontSize: '10px' }}
                itemStyle={{ color: '#22C55E' }}
              />
              <Area type="monotone" dataKey="speed" stroke="#22C55E" fillOpacity={1} fill="url(#colorSpeed)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

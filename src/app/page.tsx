
"use client";

import { useEffect, useState, useCallback } from "react";
import { Header } from "@/components/dashboard/Header";
import { RollerCard } from "@/components/dashboard/RollerCard";
import { HealthCharts } from "@/components/dashboard/HealthCharts";
import { RULPanel } from "@/components/dashboard/RULPanel";
import { AlertFeed } from "@/components/dashboard/AlertFeed";
import { SimulationTool } from "@/components/dashboard/SimulationTool";
import { MachineMap } from "@/components/dashboard/MachineMap";
import { mockBackend, Roller, Alert } from "@/lib/mock-api";
import { Loader2, RefreshCw, LayoutDashboard, Map as MapIcon, Database } from "lucide-react";

export default function Dashboard() {
  const [rollers, setRollers] = useState<Roller[]>([]);
  const [activeRollerId, setActiveRollerId] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [simulationMode, setSimulationMode] = useState(false);

  const activeRoller = rollers.find(r => r.id === activeRollerId) || rollers[0];

  const fetchData = useCallback(async () => {
    try {
      const rollersData = await mockBackend.getRollers();
      setRollers(rollersData);
      
      const alertsData = await mockBackend.getAlerts();
      setAlerts(alertsData);

      setActiveRollerId(prevId => {
        if (!prevId && rollersData.length > 0) {
          return rollersData[0].id;
        }
        return prevId;
      });
      
      setError(null);
    } catch (err) {
      setError("Communication failure with factory node. Retrying...");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData();
    }, 3000);
    return () => clearInterval(interval);
  }, [fetchData]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="font-headline tracking-widest text-primary animate-pulse">BOOTING SENTINEL OS...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header 
        isConnected={!error} 
        simulationMode={simulationMode} 
        onSimulationToggle={setSimulationMode} 
      />

      <main className="flex-1 container mx-auto p-4 md:p-6 space-y-6 pb-20">
        {/* Top Status Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-primary" />
            <h2 className="text-sm font-headline font-bold uppercase tracking-[0.3em]">Operational Dashboard</h2>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-headline uppercase tracking-widest text-muted-foreground bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
            <span className="flex items-center gap-1.5"><Database className="w-3 h-3 text-primary" /> 1.2 GB Real-time stream</span>
            <div className="w-[1px] h-3 bg-white/20" />
            <span className="flex items-center gap-1.5"><RefreshCw className="w-3 h-3 text-primary animate-spin-slow" /> Synced 0.2s ago</span>
          </div>
        </div>

        {/* Roller Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {rollers.map((roller) => (
            <RollerCard 
              key={roller.id} 
              roller={roller} 
              isActive={activeRollerId === roller.id}
              onClick={() => setActiveRollerId(roller.id)}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-6">
            <MachineMap 
              rollers={rollers} 
              activeId={activeRollerId || ''} 
              onRollerSelect={setActiveRollerId}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-8">
                <HealthCharts roller={activeRoller} />
              </div>
              <div className="md:col-span-4">
                <RULPanel rulValue={activeRoller.rul} />
              </div>
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="lg:col-span-3 space-y-6 h-full flex flex-col">
            <div className="flex-1 min-h-[400px]">
              <AlertFeed alerts={alerts} />
            </div>
            {simulationMode && (
              <div className="flex-1 min-h-[300px]">
                <SimulationTool />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="fixed bottom-0 w-full bg-background/90 border-t border-white/10 backdrop-blur-md px-6 py-2 flex justify-between items-center z-40 text-[9px] uppercase tracking-widest text-muted-foreground font-headline">
        <div className="flex gap-4">
          <span>FACTORY LOC: NORTH-A12</span>
          <span>UPTIME: 142.5 HRS</span>
        </div>
        <div className="text-primary/60">
          ENCRYPTED LINK • GLASSFORGE CLOUD-PULSE
        </div>
      </footer>
    </div>
  );
}

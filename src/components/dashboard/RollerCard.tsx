
"use client";

import { motion } from "framer-motion";
import { Thermometer, Activity, Zap, AlertTriangle } from "lucide-react";
import { Roller } from "@/lib/mock-api";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { ActiveSimulation } from "@/hooks/useLiveRollers";

interface RollerCardProps {
  roller: Roller;
  isActive: boolean;
  onClick: () => void;
  activeSimulation?: ActiveSimulation | null;
}

export function RollerCard({ roller, isActive, onClick, activeSimulation }: RollerCardProps) {
  const isCritical = roller.status === 'critical';
  const isWarning = roller.status === 'warning';

  const statusColors: Record<string, string> = {
    healthy: "text-green-500",
    warning: "text-yellow-500",
    critical: "text-red-500",
    'propagated risk': "text-orange-500",
  };

  const statusGlows: Record<string, string> = {
    healthy: "neon-glow-green",
    warning: "neon-glow-yellow",
    critical: "neon-glow-red",
    'propagated risk': "neon-glow-orange",
  };

  const statusBgs: Record<string, string> = {
    healthy: "bg-green-500/10",
    warning: "bg-yellow-500/10",
    critical: "bg-red-500/10",
    'propagated risk': "bg-orange-500/10",
  };

  const isSimulating = activeSimulation?.rollerId === roller.id;
  const simType = activeSimulation?.type;

  let simAnimate = {};
  if (isSimulating) {
    if (simType === 'wear') {
      simAnimate = { x: [-2, 2, -2, 2, 0], transition: { repeat: Infinity, duration: 0.1 } };
    } else if (simType === 'vibration') {
      simAnimate = { scale: [1, 1.05, 1], transition: { repeat: Infinity, duration: 0.2 } };
    } else if (simType === 'misalignment') {
      simAnimate = { opacity: [1, 0.4, 1], transition: { repeat: Infinity, duration: 0.1 } };
    }
  }

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      animate={isSimulating && simAnimate ? simAnimate : {}}
      className="relative"
    >
      <Card 
        onClick={onClick}
        className={cn(
          "glass-card cursor-pointer transition-all duration-300 border-white/5",
          isActive && !isSimulating && "border-primary/50 neon-glow-blue",
          isCritical && !isSimulating && "animate-pulse-critical border-red-500/30",
          !isActive && isWarning && !isSimulating && "border-yellow-500/30",
          isSimulating && simType === 'overheating' && "border-orange-500 shadow-[0_0_20px_#f97316]",
          isSimulating && simType === 'vibration' && "border-red-500 shadow-[0_0_20px_#ef4444]"
        )}
      >
        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-[10px] uppercase font-headline tracking-widest text-muted-foreground">Unit ID</p>
              <h3 className="text-lg font-headline font-bold text-white">{roller.id}</h3>
            </div>
            <div className={cn(
              "px-2 py-1 rounded text-[10px] font-headline font-bold uppercase tracking-widest",
              statusBgs[roller.status],
              statusColors[roller.status]
            )}>
              {roller.status}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Thermometer className="w-3 h-3" />
                <span className="text-[10px] uppercase tracking-tighter">Temp</span>
              </div>
              <p className="text-xl font-headline font-semibold">
                {roller.temperature[roller.temperature.length - 1].toFixed(1)}°C
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Activity className="w-3 h-3" />
                <span className="text-[10px] uppercase tracking-tighter">Vib</span>
              </div>
              <p className="text-xl font-headline font-semibold">
                {roller.vibration[roller.vibration.length - 1].toFixed(2)} mm/s
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center">
            <span className="text-[10px] uppercase text-muted-foreground font-headline">RUL Prediction</span>
            <span className={cn(
              "text-xs font-headline font-bold",
              roller.rul < 50 ? "text-red-500" : "text-primary"
            )}>
              {roller.rul.toFixed(1)} hrs
            </span>
          </div>
        </CardContent>
      </Card>
      
      {isCritical && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute -top-1 -right-1"
        >
          <AlertTriangle className="text-red-500 w-5 h-5 drop-shadow-lg" />
        </motion.div>
      )}
    </motion.div>
  );
}

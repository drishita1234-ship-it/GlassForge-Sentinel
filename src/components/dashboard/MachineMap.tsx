"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Roller } from "@/lib/mock-api";
import { cn } from "@/lib/utils";
import { AlertTriangle, Zap, Activity } from "lucide-react";

interface MachineMapProps {
  rollers: Roller[];
  activeId: string;
  onRollerSelect: (id: string) => void;
}

export function MachineMap({ rollers, activeId, onRollerSelect }: MachineMapProps) {
  // Find the first index that is critical to calculate risk propagation
  const firstCriticalIndex = rollers.findIndex(r => r.status === 'critical');

  const getStatusColor = (status: string) => {
    if (status === 'critical') return '#ef4444'; 
    if (status === 'warning') return '#eab308';
    if (status === 'propagated risk') return '#f97316'; 
    return '#22c55e';
  };

  const getStatusGlow = (status: string) => {
    if (status === 'critical') return '0 0 25px rgba(239, 68, 68, 0.8)';
    if (status === 'warning') return '0 0 15px rgba(234, 179, 8, 0.6)';
    if (status === 'propagated risk') return '0 0 15px rgba(249, 115, 22, 0.5)';
    return '0 0 10px rgba(34, 197, 94, 0.4)';
  };

  return (
    <div className="w-full glass-card border-white/5 p-12 relative overflow-hidden flex flex-col items-center justify-center min-h-[450px]">
      <div className="absolute top-6 left-6 flex flex-col gap-1 z-20">
        <h3 className="text-[12px] font-headline font-bold uppercase tracking-[0.2em] text-primary flex items-center gap-2">
          <Zap className="w-4 h-4" /> Digital Twin Visualization
        </h3>
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-2">
          <Activity className="w-3 h-3" /> System Topology • 5 Nodes Online
        </p>
      </div>

      {/* Conveyor Line Background */}
      <div className="absolute top-1/2 left-0 w-full h-16 bg-black/40 -translate-y-1/2 border-y border-white/5 shadow-inner" />
      
      <div className="relative flex items-center justify-between w-full max-w-6xl z-10 px-10">
        {rollers.map((roller, idx) => {
          const isCritical = roller.status === 'critical';
          const isWarning = roller.status === 'warning';
          const isAtRisk = roller.status === 'propagated risk';
          const statusColor = getStatusColor(roller.status);

          return (
            <div key={roller.id} className="relative flex items-center">
              {/* Connecting Line (except for last element) */}
              {idx < rollers.length - 1 && (() => {
                const isLineAtRisk = firstCriticalIndex !== -1 && idx >= firstCriticalIndex;
                const isLineCritical = roller.status === 'critical';
                
                return (
                  <div className="absolute left-[50%] w-[calc(100%+80px)] h-[4px] bg-white/5 top-[32px] -translate-y-1/2 -z-10 overflow-hidden">
                    {/* Data Flow Pulse Animation */}
                    <motion.div 
                      animate={{ 
                        x: ['-100%', '300%'],
                        opacity: [0, 1, 0]
                      }}
                      transition={{ 
                        duration: isLineCritical || isLineAtRisk ? 0.8 : 2.5, 
                        repeat: Infinity, 
                        ease: "linear" 
                      }}
                      className={cn(
                        "h-full w-24 bg-gradient-to-r from-transparent to-transparent",
                        isLineCritical ? "via-red-500" : isLineAtRisk ? "via-orange-500" : "via-primary/60"
                      )}
                    />
                  </div>
                );
              })()}

              {/* Roller Point */}
              <div className="flex flex-col items-center gap-6">
                <div className="relative group">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    onClick={() => onRollerSelect(roller.id)}
                    className={cn(
                      "w-20 h-20 rounded-full border-2 flex items-center justify-center transition-all duration-300 relative bg-background/90 backdrop-blur-md shadow-2xl",
                      activeId === roller.id ? "border-primary neon-glow-blue z-20" : "border-white/10",
                      isCritical && "animate-pulse-critical border-red-500/50",
                      isAtRisk && "border-orange-500/50"
                    )}
                  >
                    <motion.div 
                      initial={false}
                      animate={{ 
                        backgroundColor: statusColor,
                        boxShadow: getStatusGlow(roller.status),
                        scale: isCritical ? [1, 1.3, 1] : 1
                      }}
                      transition={{ 
                        duration: 0.6, 
                        repeat: isCritical ? Infinity : 0 
                      }}
                      className="w-8 h-8 rounded-full"
                    />
                    
                    <AnimatePresence>
                      {isCritical && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.5 }}
                          className="absolute -top-3 -right-3 bg-red-600 rounded-full p-1.5 shadow-lg border border-white/20"
                        >
                          <AlertTriangle className="w-4 h-4 text-white" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>

                  {/* Tooltip for propagated risk */}
                  {isAtRisk && (
                    <div className="absolute -top-14 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/90 border border-orange-500/50 text-orange-500 text-[10px] px-3 py-1.5 rounded-lg shadow-xl whitespace-nowrap z-50 pointer-events-none font-headline tracking-widest">
                      Upstream failure propagation detected
                    </div>
                  )}

                  <AnimatePresence>
                    {isAtRisk && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute -top-6 left-1/2 -translate-x-1/2 bg-orange-600/20 border border-orange-500/50 text-orange-500 text-[9px] px-3 py-1 rounded-full font-headline font-bold uppercase tracking-[0.1em] whitespace-nowrap shadow-lg backdrop-blur-sm pointer-events-none"
                      >
                        Risk Propagated
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-headline font-bold uppercase tracking-widest text-white/90">{roller.id}</span>
                  <div className={cn(
                    "text-[9px] font-headline uppercase tracking-widest px-2 py-0.5 rounded-sm font-bold",
                    isCritical ? "text-red-500 bg-red-500/10" : 
                    isWarning ? "text-yellow-500 bg-yellow-500/10" : 
                    isAtRisk ? "text-orange-500 bg-orange-500/10 border border-orange-500/20" :
                    "text-green-500 bg-green-500/10"
                  )}>
                    {roller.status}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="absolute bottom-8 flex items-center gap-8 text-[11px] uppercase font-headline text-muted-foreground tracking-[0.2em] bg-black/40 px-8 py-3 rounded-full border border-white/10 backdrop-blur-md">
        <span className="flex items-center gap-2.5"><span className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]" /> Healthy</span>
        <span className="flex items-center gap-2.5"><span className="w-3 h-3 rounded-full bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.6)]" /> Warning</span>
        <span className="flex items-center gap-2.5"><span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]" /> Critical</span>
        <span className="flex items-center gap-2.5"><span className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.7)]" /> Propagated Risk</span>
      </div>
    </div>
  );
}

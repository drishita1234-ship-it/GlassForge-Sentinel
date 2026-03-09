
"use client";

import { motion } from "framer-motion";
import { Roller } from "@/lib/mock-api";
import { cn } from "@/lib/utils";

interface MachineMapProps {
  rollers: Roller[];
  activeId: string;
  onRollerSelect: (id: string) => void;
}

export function MachineMap({ rollers, activeId, onRollerSelect }: MachineMapProps) {
  const getStatusColor = (status: string) => {
    if (status === 'critical') return '#ef4444';
    if (status === 'warning') return '#eab308';
    return '#22c55e';
  };

  return (
    <div className="w-full glass-card border-white/5 p-8 relative overflow-hidden flex items-center justify-center">
      {/* Conveyor Line Background */}
      <div className="absolute top-1/2 left-0 w-full h-8 bg-black/40 -translate-y-1/2 border-y border-white/5" />
      
      <div className="relative flex items-center justify-between w-full max-w-4xl z-10">
        {rollers.map((roller, idx) => (
          <div key={roller.id} className="relative flex items-center group">
            {/* Connecting Line (except for last element) */}
            {idx < rollers.length - 1 && (
              <div className="absolute left-1/2 w-full h-[2px] bg-white/10 overflow-hidden">
                <motion.div 
                  animate={{ x: [-20, 200] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="h-full w-20 bg-gradient-to-r from-transparent via-primary/40 to-transparent"
                />
              </div>
            )}

            {/* Roller Point */}
            <motion.button
              whileHover={{ scale: 1.2 }}
              onClick={() => onRollerSelect(roller.id)}
              className={cn(
                "w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300 relative bg-background",
                activeId === roller.id ? "border-primary neon-glow-blue z-20" : "border-white/20"
              )}
            >
              <div 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: getStatusColor(roller.status), boxShadow: `0 0 10px ${getStatusColor(roller.status)}` }}
              />
              
              {/* Tooltip on hover */}
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 px-2 py-1 bg-black border border-white/10 rounded text-[10px] font-headline uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                {roller.id} • {roller.status}
              </div>
            </motion.button>
          </div>
        ))}
      </div>

      <div className="absolute bottom-4 left-6 flex items-center gap-4 text-[10px] uppercase font-headline text-muted-foreground tracking-widest">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" /> Healthy</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500" /> Warning</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Critical</span>
      </div>
    </div>
  );
}

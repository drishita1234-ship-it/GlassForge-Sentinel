"use client";

import { motion } from "framer-motion";
import { Roller } from "@/lib/mock-api";
import { cn } from "@/lib/utils";
import { Activity, ArrowRight, ShieldAlert } from "lucide-react";

interface FailurePropagationGraphProps {
  rollers: Roller[];
}

export function FailurePropagationGraph({ rollers }: FailurePropagationGraphProps) {
  if (!rollers || rollers.length === 0) return null;

  let cascadeStress = 0;

  return (
    <div className="w-full glass-card border-white/5 p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h3 className="text-[12px] font-headline font-bold uppercase tracking-[0.2em] text-primary flex items-center gap-2">
          <ShieldAlert className="w-4 h-4" /> Failure Propagation Graph
        </h3>
        <div className="flex items-center gap-4 text-[10px] uppercase font-headline text-muted-foreground tracking-widest">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500" /> Normal</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-orange-500" /> Medium Stress</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500" /> High Stress</span>
        </div>
      </div>

      <div className="relative flex items-center justify-between w-full pt-8 pb-4 px-4 overflow-x-auto">
        {rollers.map((roller, idx) => {
          // Calculate outgoing stress for the *edge* leaving this roller
          if (roller.status === 'critical') cascadeStress += 2.0;
          else if (roller.status === 'warning') cascadeStress += 1.0;

          // Determine edge color based on accumulated stress flowing downstream
          let edgeColor = "bg-blue-500";
          let edgeShadow = "shadow-[0_0_10px_rgba(59,130,246,0.4)]";
          let edgeFlowColor = "via-blue-400";
          
          if (cascadeStress >= 1.5) {
            edgeColor = "bg-red-500";
            edgeShadow = "shadow-[0_0_15px_rgba(239,68,68,0.8)]";
            edgeFlowColor = "via-red-400";
          } else if (cascadeStress >= 0.25) {
            edgeColor = "bg-orange-500";
            edgeShadow = "shadow-[0_0_15px_rgba(249,115,22,0.6)]";
            edgeFlowColor = "via-orange-400";
          }

          const hasEdge = idx < rollers.length - 1;

          // Decay stress for the exact next node in the loop
          const currentStressSnapshot = cascadeStress;
          cascadeStress *= 0.5;

          return (
            <div key={roller.id} className="relative flex items-center shrink-0">
              {/* Node */}
              <div className="flex flex-col items-center gap-3 relative z-10">
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center border-2 bg-background/90 backdrop-blur-md shadow-xl",
                    roller.status === 'critical' ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]' :
                    roller.status === 'warning' ? 'border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.3)]' :
                    roller.status === 'propagated risk' ? 'border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.3)]' :
                    'border-blue-500/50'
                  )}
                >
                  <span className="text-xs font-headline font-bold text-white tracking-wider">
                    {roller.id.replace('RLR-', '')}
                  </span>
                </motion.div>
                <span className="text-[9px] uppercase tracking-widest text-muted-foreground font-headline">
                  {roller.status}
                </span>
              </div>

              {/* Directed Edge */}
              {hasEdge && (
                <div className="w-16 md:w-32 h-[3px] mx-2 relative rounded-full overflow-hidden bg-white/5">
                  <div className={cn("absolute inset-0 opacity-40 transition-colors duration-500", edgeColor, edgeShadow)} />
                  <motion.div
                    animate={{
                      x: ['-100%', '300%'],
                      opacity: [0, 1, 0]
                    }}
                    transition={{
                      duration: currentStressSnapshot >= 1.5 ? 0.6 : currentStressSnapshot >= 0.25 ? 1.0 : 2.0,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                    className={cn(
                      "h-full w-1/2 bg-gradient-to-r from-transparent to-transparent opacity-80",
                      edgeFlowColor
                    )}
                  />
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 text-white/50">
                    <ArrowRight className={cn("w-3 h-3 absolute -right-1 -top-1.5", edgeColor.replace('bg-', 'text-'))} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

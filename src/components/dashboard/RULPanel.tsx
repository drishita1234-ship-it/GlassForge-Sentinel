"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface RULPanelProps {
  rulValue: number; // in hours
}

export function RULPanel({ rulValue }: RULPanelProps) {
  const [lastComputed, setLastComputed] = useState<string>("");
  const maxRUL = 600;
  const percentage = Math.min(100, Math.max(0, (rulValue / maxRUL) * 100));
  
  const statusColor = rulValue < 50 ? "text-red-500" : rulValue < 150 ? "text-yellow-500" : "text-primary";

  useEffect(() => {
    // Set the time only on the client to avoid hydration mismatch
    setLastComputed(new Date().toLocaleTimeString());
  }, [rulValue]);

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex-1 flex flex-col items-center justify-center relative p-6 glass-card border-white/5">
        <div className="relative w-40 h-40 flex items-center justify-center">
          {/* Circular Progress (Simplified with SVG) */}
          <svg className="absolute w-full h-full -rotate-90">
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="transparent"
              stroke="currentColor"
              strokeWidth="8"
              className="text-white/5"
            />
            <motion.circle
              cx="80"
              cy="80"
              r="70"
              fill="transparent"
              stroke="currentColor"
              strokeWidth="8"
              strokeDasharray="440"
              initial={{ strokeDashoffset: 440 }}
              animate={{ strokeDashoffset: 440 - (440 * percentage) / 100 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className={statusColor}
            />
          </svg>
          <div className="text-center">
            <motion.span 
              key={rulValue}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`text-4xl font-headline font-bold block ${statusColor}`}
            >
              {rulValue.toFixed(1)}
            </motion.span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-headline">Hours Remaining</span>
          </div>
        </div>
      </div>

      <div className="glass-card p-4 border-white/5 space-y-3">
        <div className="flex justify-between items-center text-xs uppercase tracking-widest font-headline text-muted-foreground">
          <span>Reliability Index</span>
          <span className={statusColor}>{percentage.toFixed(1)}%</span>
        </div>
        <Progress value={percentage} className="h-1.5" />
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase font-headline">
          <Clock className="w-3 h-3" />
          <span>Last computed: {lastComputed || "Calculating..."}</span>
        </div>
      </div>
    </div>
  );
}

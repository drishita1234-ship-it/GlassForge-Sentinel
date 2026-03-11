"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface RULPanelProps {
  rulValue: number; // in hours
}

export function RULPanel({ rulValue }: RULPanelProps) {
  // Convert hours to total seconds
  const initialSeconds = Math.max(0, Math.floor(rulValue * 3600));
  const [secondsRemaining, setSecondsRemaining] = useState(initialSeconds);
  const [lastComputed, setLastComputed] = useState<string>("");

  // Update starting time whenever the API provides a new prediction (every 3s)
  useEffect(() => {
    setSecondsRemaining(Math.max(0, Math.floor(rulValue * 3600)));
    setLastComputed(new Date().toLocaleTimeString());
  }, [rulValue]);

  // Local 1-second interval to tick the UI timer down
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Color thresholds based on total hours remaining
  const hoursRemainingData = secondsRemaining / 3600;
  const roundedHours = Math.round(hoursRemainingData);
  
  let statusColor = "text-primary";
  if (hoursRemainingData < 6) {
    statusColor = "text-red-500";
  } else if (hoursRemainingData < 24) {
    statusColor = "text-orange-500";
  }

  const maxRULHours = 600;
  const percentage = Math.min(100, Math.max(0, (hoursRemainingData / maxRULHours) * 100));

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex-1 flex flex-col items-center justify-center relative p-6 glass-card border-white/5">
        <div className="relative w-56 h-56 flex items-center justify-center">
          <svg className="absolute w-full h-full -rotate-90">
            <circle
              cx="112"
              cy="112"
              r="96"
              fill="transparent"
              stroke="currentColor"
              strokeWidth="6"
              className="text-white/5"
            />
            <motion.circle
              cx="112"
              cy="112"
              r="96"
              fill="transparent"
              stroke="currentColor"
              strokeWidth="6"
              strokeDasharray="603"
              initial={{ strokeDashoffset: 603 }}
              animate={{ strokeDashoffset: 603 - (603 * percentage) / 100 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className={statusColor}
            />
          </svg>
          <div className="flex flex-col items-center justify-center text-center max-w-[70%] overflow-hidden">
            <motion.span 
              key={roundedHours}
              initial={{ opacity: 0.8, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              style={{ fontSize: "4rem" }}
              className={`font-mono font-semibold block overflow-hidden leading-tight ${statusColor}`}
            >
              {roundedHours}
            </motion.span>
            <span 
              style={{ fontSize: "0.8rem", opacity: 0.7 }}
              className="uppercase tracking-widest text-muted-foreground font-headline block w-full truncate mt-1"
            >
              HOURS REMAINING
            </span>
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
          <span>Sync node: {lastComputed || "Calculating..."}</span>
        </div>
      </div>
    </div>
  );
}

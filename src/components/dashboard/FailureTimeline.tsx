"use client";

import { motion } from "framer-motion";
import { Clock, AlertTriangle } from "lucide-react";
import { TimelineEvent } from "@/hooks/useLiveRollers";
import { cn } from "@/lib/utils";

interface FailureTimelineProps {
  timeline: TimelineEvent[];
}

export function FailureTimeline({ timeline }: FailureTimelineProps) {
  if (!timeline || timeline.length === 0) return null;

  return (
    <div className="w-full glass-card border-white/5 p-6 flex flex-col gap-6 overflow-hidden">
      <div className="flex items-center justify-between whitespace-nowrap">
        <div className="flex items-center gap-2 text-primary">
          <Clock className="w-4 h-4" />
          <h3 className="text-[12px] font-headline font-bold uppercase tracking-[0.2em]">Failure Timeline Predictor</h3>
        </div>
        <div className="flex items-center gap-3 text-[9px] uppercase font-headline tracking-widest text-muted-foreground">
           <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Failure</span>
           <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" /> Cascade</span>
        </div>
      </div>
      
      <div className="w-full overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-white/10 custom-scrollbar">
        <div className="flex items-start justify-between min-w-[450px] relative mt-6 px-2">
          {/* Global Horizontal line background */}
          <div className="absolute left-6 right-10 top-[7px] h-[2px] bg-white/10 -z-10" />

          {/* Start Point (Now) */}
          <div className="flex flex-col items-center gap-3 relative z-10 w-12 shrink-0">
            <div className="text-[10px] text-muted-foreground font-headline uppercase tracking-widest absolute -top-5">
              Now
            </div>
            <div className="w-4 h-4 rounded-full border-2 border-background bg-primary shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
          </div>

          {timeline.map((event, idx) => {
            const isFailure = event.event === 'Failure';
            const isImminent = event.time < 12;

            return (
              <div key={`${event.roller}-${idx}`} className="flex flex-col items-center gap-3 relative group w-24 shrink-0">
                {/* Event Time */}
                <div className="text-[11px] font-headline font-bold text-white tracking-widest absolute -top-5 bg-background px-1 z-10">
                  {Math.ceil(event.time)}h
                </div>

                {/* Node Marker */}
                <div className="relative">
                  {isImminent && (
                    <motion.div
                      animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0, 0.8] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      className={cn(
                        "absolute inset-0 rounded-full",
                        isFailure ? "bg-red-500" : "bg-orange-500"
                      )}
                    />
                  )}
                  <div 
                    className={cn(
                      "w-4 h-4 rounded-full z-10 relative border-2 border-background transition-transform duration-300 group-hover:scale-125 flex items-center justify-center",
                      isFailure 
                        ? "bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]" 
                        : "bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.8)]"
                    )} 
                  >
                  </div>
                </div>

                {/* Event Details */}
                <div className="flex flex-col items-center mt-1">
                  <span className="text-[11px] font-headline font-bold text-white tracking-widest">{event.roller}</span>
                  <span className={cn(
                    "text-[9px] uppercase font-headline tracking-widest mt-1 px-1.5 py-0.5 rounded text-center inline-block whitespace-nowrap",
                    isFailure ? "text-red-400 bg-red-500/10 border border-red-500/20" : "text-orange-400 bg-orange-500/10 border border-orange-500/20"
                  )}>
                    {event.event}
                  </span>
                </div>
                
                {/* Connecting Line (active color if imminent) */}
                {isImminent && (
                   <div className="absolute right-[50%] w-[calc(100%-16px)] h-[2px] top-[7px] -z-10 bg-gradient-to-r from-transparent to-red-500/50" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

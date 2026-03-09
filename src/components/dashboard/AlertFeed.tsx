
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Bell, Info, AlertCircle, AlertTriangle } from "lucide-react";
import { Alert as AlertType } from "@/lib/mock-api";
import { ScrollArea } from "@/components/ui/scroll-area";

interface AlertFeedProps {
  alerts: AlertType[];
}

export function AlertFeed({ alerts }: AlertFeedProps) {
  return (
    <div className="flex flex-col h-full glass-card border-white/5 overflow-hidden">
      <div className="p-4 border-b border-white/10 flex items-center gap-2 bg-white/5">
        <Bell className="w-4 h-4 text-yellow-500" />
        <h2 className="text-xs uppercase font-headline font-bold tracking-[0.2em] text-white">Neural Alert Feed</h2>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {alerts.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-xs text-muted-foreground uppercase font-headline">
                No active threats detected
              </div>
            ) : (
              alerts.map((alert) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`p-3 rounded border transition-all ${
                    alert.severity === 'critical' 
                      ? 'border-red-500/50 bg-red-500/10 animate-shake neon-glow-red' 
                      : alert.severity === 'warning'
                      ? 'border-yellow-500/30 bg-yellow-500/5'
                      : 'border-white/10 bg-white/5'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {alert.severity === 'critical' ? (
                      <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    ) : alert.severity === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0" />
                    ) : (
                      <Info className="w-4 h-4 text-primary shrink-0" />
                    )}
                    <div className="space-y-1 overflow-hidden">
                      <div className="flex justify-between items-center gap-2">
                        <span className={`text-[10px] font-headline font-bold uppercase ${
                          alert.severity === 'critical' ? 'text-red-500' : 'text-muted-foreground'
                        }`}>
                          {alert.rollerId}
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground/60">{alert.timestamp}</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-tight">{alert.message}</p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>
    </div>
  );
}

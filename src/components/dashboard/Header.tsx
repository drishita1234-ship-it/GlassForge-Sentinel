
"use client";

import { motion } from "framer-motion";
import { Activity, Zap, Terminal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface HeaderProps {
  isConnected: boolean;
  simulationMode: boolean;
  onSimulationToggle: (val: boolean) => void;
}

export function Header({ isConnected, simulationMode, onSimulationToggle }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.div 
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/40 neon-glow-blue"
          >
            <Zap className="text-primary w-6 h-6" />
          </motion.div>
          <div>
            <h1 className="font-headline text-2xl font-bold tracking-wider text-primary">
              GLASSFORGE SENTINEL
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground leading-none">
              Autonomous Factory Monitoring
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 neon-glow-green' : 'bg-red-500 neon-glow-red'}`} />
            <span className="text-xs font-headline font-medium text-muted-foreground uppercase">
              {isConnected ? 'System Online' : 'System Offline'}
            </span>
          </div>

          <div className="h-6 w-[1px] bg-white/10" />

          <div className="flex items-center space-x-2">
            <Switch 
              id="simulation-mode" 
              checked={simulationMode}
              onCheckedChange={onSimulationToggle}
            />
            <Label htmlFor="simulation-mode" className="text-xs uppercase tracking-wider font-headline cursor-pointer">
              Failure Forge
            </Label>
          </div>

          <Badge variant="outline" className="border-primary/50 text-primary font-headline tracking-widest hidden md:flex">
            VER: 2.4.0-BETA
          </Badge>
        </div>
      </div>
    </header>
  );
}

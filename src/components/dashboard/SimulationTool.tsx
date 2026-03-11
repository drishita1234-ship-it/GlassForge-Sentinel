
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Cpu, Flame, Settings, Zap, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SimulationToolProps {
  activeRollerId: string;
  onTrigger: (rollerId: string, type: 'overheating' | 'wear' | 'misalignment' | 'vibration') => void;
}

export function SimulationTool({ activeRollerId, onTrigger }: SimulationToolProps) {
  const handleTrigger = (type: 'overheating' | 'wear' | 'misalignment' | 'vibration') => {
    onTrigger(activeRollerId, type);
  };
  const [activeStep, setActiveStep] = useState<number>(0);

  const [scenario, setScenario] = useState("");

  return (
    <div className="flex flex-col h-full glass-card border-white/5 overflow-hidden">
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-orange-500" />
          <h2 className="text-xs uppercase font-headline font-bold tracking-[0.2em] text-orange-500">Failure Forge</h2>
        </div>
        <div className="text-[10px] text-muted-foreground font-mono">SIMULATION OVERRIDE</div>
      </div>

      <div className="flex-1 p-4 flex flex-col gap-4 overflow-hidden">
        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4">
            <div className="text-xs text-muted-foreground leading-relaxed font-headline">
              Inject synthetic degradation anomalies directly into <strong className="text-white">{activeRollerId}</strong> to evaluate the predictive ML models and dashboard responsiveness.
            </div>

            <div className="grid grid-cols-1 gap-3 mt-4">
              <Button 
                onClick={() => handleTrigger('overheating')} 
                variant="outline"
                className="justify-start border-orange-500/30 hover:bg-orange-500/10 hover:border-orange-500/50 text-orange-500 font-headline uppercase text-[10px] tracking-widest transition-all"
              >
                <Flame className="w-4 h-4 mr-3" />
                Simulate Overheating
              </Button>
              
              <Button 
                onClick={() => handleTrigger('wear')} 
                variant="outline"
                className="justify-start border-yellow-500/30 hover:bg-yellow-500/10 hover:border-yellow-500/50 text-yellow-500 font-headline uppercase text-[10px] tracking-widest transition-all"
              >
                <Settings className="w-4 h-4 mr-3" />
                Simulate Bearing Wear
              </Button>
              
              <Button 
                onClick={() => handleTrigger('misalignment')} 
                variant="outline"
                className="justify-start border-purple-500/30 hover:bg-purple-500/10 hover:border-purple-500/50 text-purple-500 font-headline uppercase text-[10px] tracking-widest transition-all"
              >
                <Compass className="w-4 h-4 mr-3" />
                Simulate Misalignment
              </Button>
              
              <Button 
                onClick={() => handleTrigger('vibration')} 
                variant="outline"
                className="justify-start border-red-500/30 hover:bg-red-500/10 hover:border-red-500/50 text-red-500 font-headline uppercase text-[10px] tracking-widest transition-all"
              >
                <Zap className="w-4 h-4 mr-3" />
                Simulate Vibration Spike
              </Button>
            </div>
          </div>
        </ScrollArea>
      </div>

      <div className="p-4 bg-black/20 border-t border-white/10 flex items-center gap-2 text-[10px] font-mono text-primary/60 uppercase">
        <Terminal className="w-3 h-3" />
        <span>Ready for input sequence</span>
      </div>
    </div>
  );
}

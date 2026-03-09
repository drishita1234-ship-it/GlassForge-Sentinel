
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Send, ShieldCheck, BrainCircuit, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { aiRemediationRecommendations } from "@/ai/flows/ai-remediation-recommendations-flow";
import { mockBackend } from "@/lib/mock-api";
import { ScrollArea } from "@/components/ui/scroll-area";

export function SimulationTool() {
  const [scenario, setScenario] = useState("");
  const [isSimulating, setIsSimulating] = useState(false);
  const [remediation, setRemediation] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<number>(0);

  const handleSimulate = async () => {
    if (!scenario) return;
    setIsSimulating(true);
    setRemediation(null);
    setActiveStep(1);

    try {
      // 1. Trigger Simulation in Backend
      await mockBackend.simulateFailure(scenario);
      setActiveStep(2);

      // 2. Fetch AI Remediation
      const result = await aiRemediationRecommendations({ failureScenario: scenario });
      setRemediation(result.recommendations);
      setActiveStep(3);
    } catch (error) {
      console.error(error);
      setRemediation("Failed to generate remediation strategy. System error.");
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="flex flex-col h-full glass-card border-white/5 overflow-hidden">
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 text-primary" />
          <h2 className="text-xs uppercase font-headline font-bold tracking-[0.2em] text-primary">Simulation Forge</h2>
        </div>
        <div className="text-[10px] text-muted-foreground font-mono">GEN-AI OVERRIDE</div>
      </div>

      <div className="flex-1 p-4 flex flex-col gap-4 overflow-hidden">
        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4">
            <div className="text-xs text-muted-foreground leading-relaxed font-headline">
              Enter a hypothetical failure scenario to trigger localized degradation and receive AI-generated maintenance remediation protocols.
            </div>

            <div className="flex gap-2">
              <Input 
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                placeholder="e.g., 'Simulation vibration spike at 50Hz'..." 
                className="bg-black/40 border-white/10 text-xs font-headline tracking-wide focus-visible:ring-primary"
              />
              <Button 
                onClick={handleSimulate} 
                disabled={isSimulating}
                size="icon"
                className="bg-primary hover:bg-primary/80 shrink-0"
              >
                {isSimulating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>

            <AnimatePresence>
              {isSimulating && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-2 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${activeStep >= 1 ? 'bg-primary neon-glow-blue' : 'bg-white/10'}`} />
                    <span className="text-[10px] uppercase font-headline tracking-widest text-muted-foreground">Analyzing Stress Vectors</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${activeStep >= 2 ? 'bg-primary neon-glow-blue' : 'bg-white/10'}`} />
                    <span className="text-[10px] uppercase font-headline tracking-widest text-muted-foreground">Mapping Degradation Matrix</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${activeStep >= 3 ? 'bg-primary neon-glow-blue' : 'bg-white/10'}`} />
                    <span className="text-[10px] uppercase font-headline tracking-widest text-muted-foreground">Consulting Maintenance Logic</span>
                  </div>
                </motion.div>
              )}

              {remediation && !isSimulating && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-4 rounded border border-primary/20 bg-primary/5 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                    <h3 className="text-[10px] uppercase font-headline font-bold text-primary">Maintenance Directive</h3>
                  </div>
                  <div className="text-xs leading-relaxed text-muted-foreground whitespace-pre-line font-body">
                    {remediation}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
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

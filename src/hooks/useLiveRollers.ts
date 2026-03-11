import { useState, useEffect, useCallback, useRef } from 'react';
import { SensorData, predictRollerHealth, checkApiHealth } from '../lib/api/predict';
import { Roller, RollerStatus, Alert } from '../lib/mock-api';

export interface TimelineEvent {
  roller: string;
  event: 'Failure' | 'Cascade Risk';
  time: number;
}

export interface ActiveSimulation {
  rollerId: string;
  type: 'overheating' | 'wear' | 'misalignment' | 'vibration';
  timestamp: number;
}

export function calculateFailureTimeline(rollers: Roller[]): TimelineEvent[] {
  if (!rollers || rollers.length === 0) return [];

  // 1. Find the earliest failing roller
  let earliestFailingRoller = rollers[0];
  for (let i = 1; i < rollers.length; i++) {
    if (rollers[i].rul < earliestFailingRoller.rul) {
      earliestFailingRoller = rollers[i];
    }
  }

  const events: TimelineEvent[] = [];
  const baseTime = earliestFailingRoller.rul;
  
  events.push({
    roller: earliestFailingRoller.id,
    event: "Failure",
    time: baseTime
  });

  // 2. Add downstream cascades (+4 hours per roller)
  const startIndex = rollers.findIndex(r => r.id === earliestFailingRoller.id);
  let currentTime = baseTime;

  for (let i = startIndex + 1; i < rollers.length; i++) {
    currentTime += 4;
    events.push({
      roller: rollers[i].id,
      event: "Cascade Risk",
      time: currentTime
    });
  }

  return events;
}

interface RollerState {
  // Required independent ML Fields
  temperature: number;
  vibration: number;
  rpm: number;
  load: number;
  wear: number;
  thermal_stress: number;
  vibration_spike: number;
  health_score: number;
  remaining_life: number;
  status: RollerStatus;
  
  // UI specific fields for charts and arrays
  id: string;
  name: string;
  temperatureHistory: number[];
  vibrationHistory: number[];
  speedHistory: number[];
  
  // Simulation modifiers
  artificialTemperatureSpike: number;
  artificialVibrationSpike: number;
  artificialWearSpike: number;
  artificialRpmSpike: number;
  artificialThermalStressSpike: number;
}

const createInitialRollerState = (id: string, index: number): RollerState => {
  let temp = 450;
  let vib = 0.2;
  let wear = 0.05;
  let load = 0.5;

  if (id === 'RLR-001') temp = 465; // slightly hotter
  if (id === 'RLR-002') vib = 0.30; // higher vibration
  if (id === 'RLR-003') wear = 0.01; // slower wear
  if (id === 'RLR-004') load = 0.65; // moderate load
  // RLR-005 balanced

  return {
    id,
    name: `Conveyor Roller ${index + 1}`,
    temperature: temp,
    vibration: vib,
    rpm: 120,
    load: load,
    wear: wear,
    thermal_stress: 0.2,
    vibration_spike: 0,
    health_score: 100,
    remaining_life: 500,
    status: 'healthy',
    temperatureHistory: Array(7).fill(temp),
    vibrationHistory: Array(7).fill(vib),
    speedHistory: Array(7).fill(120),
    artificialTemperatureSpike: 0,
    artificialVibrationSpike: 0,
    artificialWearSpike: 0,
    artificialRpmSpike: 0,
    artificialThermalStressSpike: 0,
  };
};

export function useLiveRollers() {
  // 1. Independent sensor streams dictionary (React State triggers renders)
  const [rollersState, setRollersState] = useState<Record<string, RollerState>>({
    "RLR-001": createInitialRollerState("RLR-001", 0),
    "RLR-002": createInitialRollerState("RLR-002", 1),
    "RLR-003": createInitialRollerState("RLR-003", 2),
    "RLR-004": createInitialRollerState("RLR-004", 3),
    "RLR-005": createInitialRollerState("RLR-005", 4),
  });
  
  // Use a ref to strictly mirror state for synchronous reading inside the async interval
  const rollersRef = useRef(rollersState);
  useEffect(() => {
    rollersRef.current = rollersState;
  }, [rollersState]);

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isConnected, setIsConnected] = useState(true);
  const [activeSimulation, setActiveSimulation] = useState<ActiveSimulation | null>(null);
  
  // Track timeline alerts to prevent spamming
  const timelineAlertsSent = useRef<Set<string>>(new Set());

  // 3. Simulation buttons modify the selected roller's sensor data
  const triggerSimulation = useCallback(async (rollerId: string, type: 'overheating' | 'wear' | 'misalignment' | 'vibration') => {
    const currentState = rollersState[rollerId];
    if (!currentState) return;

    let newTemp = currentState.temperature;
    let newVib = currentState.vibration;
    let newWear = currentState.wear;
    let newRpm = currentState.rpm;
    let newThermalStress = currentState.thermal_stress;
    let newVibSpike = currentState.vibration_spike;

    switch (type) {
      case 'overheating':
        newTemp += 60;
        newThermalStress += 0.4;
        break;
      case 'wear':
        newWear += 0.3;
        newVib += 0.2;
        break;
      case 'misalignment':
        newRpm -= 8;
        newVib += 0.3;
        break;
      case 'vibration':
        newVib = 0.9;
        newVibSpike = 1;
        break;
    }

    if (newTemp > 515) newTemp = 515;
    if (newVib > 0.95) newVib = 0.95;
    if (newWear > 0.98) newWear = 0.98;

    console.log("Simulation triggered", rollerId, type);
    setActiveSimulation({ rollerId, type, timestamp: Date.now() });
    setTimeout(() => {
      setActiveSimulation(current => current?.timestamp === Date.now() ? current : null);
    }, 4000); // UI visual anomaly lifespan (4 seconds)

    const sensorData: SensorData = {
      temperature: Number(newTemp.toFixed(2)),
      vibration: Number(Math.min(1.0, newVib).toFixed(4)),
      rpm: Number(newRpm.toFixed(2)),
      load: Number(currentState.load.toFixed(4)),
      wear: Number(Math.min(1.0, newWear).toFixed(4)),
      thermal_stress: Number(newThermalStress.toFixed(4)),
      vibration_spike: newVibSpike,
    };

    try {
      const prediction = await predictRollerHealth(sensorData);
      console.log("ML prediction response", prediction);
      
      setRollersState((prev) => {
        const state = { ...prev[rollerId] };
        
        const nextTempHist = [...state.temperatureHistory.slice(1), sensorData.temperature];
        const nextVibHist = [...state.vibrationHistory.slice(1), sensorData.vibration];
        const nextRpmHist = [...state.speedHistory.slice(1), sensorData.rpm];
        const pStatus = prediction.status.toLowerCase() as RollerStatus;

        return {
          ...prev,
          [rollerId]: {
            ...state,
            ...sensorData,
            temperatureHistory: nextTempHist,
            vibrationHistory: nextVibHist,
            speedHistory: nextRpmHist,
            health_score: prediction.health_score,
            remaining_life: prediction.remaining_life,
            status: pStatus,
          }
        };
      });

      if (prediction.status === "Warning" || prediction.status === "Critical") {
        setAlerts((current) => {
          const newAlert: Alert = {
            id: Math.random().toString(36).substring(2, 9),
            rollerId,
            severity: prediction.status === "Critical" ? 'critical' : 'warning',
            message: prediction.status === "Critical" 
               ? `${rollerId} failure predicted within ${Math.ceil(prediction.remaining_life)} hours`
               : `${rollerId} vibration or temperature anomaly detected`,
            timestamp: new Date().toISOString(),
          };
          return [newAlert, ...current].slice(0, 20);
        });
      }
    } catch (err) {
      console.error("Simulation API call failed", err);
    }
  }, [rollersState]);

  // 2. ML API integration per roller
  useEffect(() => {
    let isMounted = true;

    const interval = setInterval(async () => {
      try {
        // Read directly from the mirrored Ref to avoid putting state in the dependency array
        const currentDict = rollersRef.current;
        const newAlerts: Alert[] = [];
        
        const rollerIds = Object.keys(currentDict);
        const promises = rollerIds.map(async (id) => {
          const sim = currentDict[id];

          // Base natural degradation (random walk)
          let newTemp = sim.temperature + (Math.random() * 6 - 3);
          let newVib = sim.vibration + (Math.random() * 0.06 - 0.03);
          
          // Slower wear for RLR-003
          let wearRate = id === 'RLR-003' ? 0.001 : 0.004;
          let newWear = sim.wear + (Math.random() * wearRate);
          let newLoad = sim.load + (Math.random() * 0.04 - 0.02);

          // Hard physical limits for base sensor drift
          if (newTemp > 515) newTemp = 515;
          if (newTemp < 300) newTemp = 300;
          if (newVib > 0.95) newVib = 0.95;
          if (newVib < 0.05) newVib = 0.05;
          if (newWear > 0.98) newWear = 0.98;
          if (newWear < 0) newWear = 0;
          if (newLoad > 0.9) newLoad = 0.9;
          if (newLoad < 0.1) newLoad = 0.1;

          const isAnomaly = Math.random() < 0.05;

          // Apply artificial spikes and anomaly
          newTemp = (isAnomaly ? newTemp + 20 + Math.random() * 30 : newTemp) + sim.artificialTemperatureSpike;
          newVib = (isAnomaly ? Math.min(1.0, newVib + 0.3 + Math.random() * 0.2) : newVib) + sim.artificialVibrationSpike;
          newWear = newWear + sim.artificialWearSpike;
          
          const rpm = 110 + Math.random() * 15 + sim.artificialRpmSpike;
          const load = Math.max(0, Math.min(1, newLoad + (isAnomaly ? 0.2 : 0)));
          const thermal_stress = Math.max(0, Math.min(1, ((newTemp - 420) / 100) + sim.artificialThermalStressSpike));
          const vibration_spike = isAnomaly || sim.artificialVibrationSpike > 0.4 || sim.vibration_spike === 1 ? 1 : 0;

          const sensorData: SensorData = {
            temperature: Number(newTemp.toFixed(2)),
            vibration: Number(Math.min(1.0, newVib).toFixed(4)),
            rpm: Number(rpm.toFixed(2)),
            load: Number(load.toFixed(4)),
            wear: Number(Math.min(1.0, newWear).toFixed(4)),
            thermal_stress: Number(thermal_stress.toFixed(4)),
            vibration_spike,
          };

          // API Call independently per roller
          const prediction = await predictRollerHealth(sensorData);
          return { id, sensorData, prediction, sim };
        });

        // Resolve all 5 concurrent ML requests
        const results = await Promise.all(promises);

        if (!isMounted) return;

        // Safely commit all API results back to React State in a single pure functional update
        setRollersState((latestDict) => {
          const updatedDict = { ...latestDict };
          
          results.forEach(({ id, sensorData, prediction }) => {
             const currentBase = latestDict[id];
             if (!currentBase) return;
             
             // Decay spikes
             const decayTemp = currentBase.artificialTemperatureSpike * 0.9;
             const decayVib = currentBase.artificialVibrationSpike * 0.9;
             const decayRpm = currentBase.artificialRpmSpike * 0.9;
             const decayStress = currentBase.artificialThermalStressSpike * 0.9;
             const decayVio = 0; // Reset instantaneous spike

             // Update chart arrays
             const nextTempHist = [...currentBase.temperatureHistory.slice(1), sensorData.temperature];
             const nextVibHist = [...currentBase.vibrationHistory.slice(1), sensorData.vibration];
             const nextRpmHist = [...currentBase.speedHistory.slice(1), sensorData.rpm];
             const pStatus = prediction.status.toLowerCase() as RollerStatus;

             // Map the independently retrieved RUL and status into the individual rollers
             updatedDict[id] = {
               ...currentBase,
               ...sensorData, 
               temperatureHistory: nextTempHist,
               vibrationHistory: nextVibHist,
               speedHistory: nextRpmHist,
               health_score: prediction.health_score,
               remaining_life: prediction.remaining_life,
               status: pStatus,
               artificialTemperatureSpike: decayTemp,
               artificialVibrationSpike: decayVib,
               artificialRpmSpike: decayRpm,
               artificialThermalStressSpike: decayStress,
               vibration_spike: decayVio
             };

             // 4. Alerts processing
             if (prediction.status === "Warning" || prediction.status === "Critical") {
                newAlerts.push({
                  id: Math.random().toString(36).substring(2, 9),
                  rollerId: id,
                  severity: prediction.status === "Critical" ? 'critical' : 'warning',
                  message: prediction.status === "Critical" 
                     ? `${id} failure predicted within ${Math.ceil(prediction.remaining_life)} hours`
                     : `${id} vibration or temperature anomaly detected`,
                  timestamp: new Date().toISOString(),
                });
             }
        });

          // 8. Cascade Propagation Logic
          const rollerSequence = ["RLR-001", "RLR-002", "RLR-003", "RLR-004", "RLR-005"];
          let cascadeVib = 0;
          let cascadeWear = 0;
          let cascadeStress = 0;
          let cascadeSource = "";

          rollerSequence.forEach((id) => {
             const roller = updatedDict[id];
             if (!roller) return;

             // Apply incoming cascade from upstream nodes
             if (cascadeVib > 0 || cascadeWear > 0 || cascadeStress > 0) {
                 roller.vibration = Math.min(0.95, roller.vibration + cascadeVib);
                 roller.wear = Math.min(0.98, roller.wear + cascadeWear);
                 roller.thermal_stress = Math.min(1.0, roller.thermal_stress + cascadeStress);
                 
                 // Update the chart history array so the UI graph visibly reflects the propagated destruction
                 roller.vibrationHistory[roller.vibrationHistory.length - 1] = roller.vibration;
                 
                 // Trigger Propagated Risk status if it was healthy
                 if (roller.status === "healthy") {
                     roller.status = "propagated risk" as RollerStatus;
                     
                     // Only generate the alert if the previous state wasn't propagated risk
                     if (currentDict[id]?.status !== "propagated risk") {
                         newAlerts.push({
                            id: Math.random().toString(36).substring(2, 9),
                            rollerId: id,
                            severity: "warning",
                            message: `Propagated Risk: ${id} affected by upstream degradation (${cascadeSource})`,
                            timestamp: new Date().toISOString(),
                         });
                     }
                 }
             }

             // Generate outgoing cascade for downstream rollers
             if (roller.status === "critical") {
                 cascadeVib += 0.15;
                 cascadeWear += 0.10;
                 cascadeStress += 0.10;
                 if (!cascadeSource) cascadeSource = id;
             } else if (roller.status === "warning") {
                 cascadeVib += 0.07;
                 cascadeWear += 0.05;
                 if (!cascadeSource) cascadeSource = id;
             }

             // Decay cascade for next distance nodes (proportional damping)
             cascadeVib *= 0.5;
             cascadeWear *= 0.5;
             cascadeStress *= 0.5;
          });

          // 9. Timeline Predictions
          const rollersArrayTemp: Roller[] = rollerSequence.map(id => ({
            id,
            name: updatedDict[id].name,
            status: updatedDict[id].status,
            temperature: updatedDict[id].temperatureHistory,
            vibration: updatedDict[id].vibrationHistory,
            speed: updatedDict[id].speedHistory,
            rul: updatedDict[id].remaining_life
          }));

          const timelineForecast = calculateFailureTimeline(rollersArrayTemp);
          
          timelineForecast.forEach(event => {
            if (event.event === "Cascade Risk") {
              const alertKey = `cascade-risk-${event.roller}-${Math.floor(event.time / 10)}`; // alert once per 10 hour window shift
              if (!timelineAlertsSent.current.has(alertKey)) {
                newAlerts.push({
                  id: Math.random().toString(36).substring(2, 9),
                  rollerId: event.roller,
                  severity: "warning",
                  message: `Cascade Risk Expected: ${event.roller} in ${Math.ceil(event.time)} hours due to upstream degradation.`,
                  timestamp: new Date().toISOString()
                });
                timelineAlertsSent.current.add(alertKey);
              }
            }
          });

          if (newAlerts.length > 0) {
            setAlerts((current) => [...newAlerts, ...current].slice(0, 30));
          }
          
          return updatedDict;
        });
        
        setIsConnected(true);
      } catch (err) {
        console.error("FastAPI Prediction failed:", err);
        if (isMounted) setIsConnected(false);
      }
    }, 3000); // Trigger every 3 seconds

    const cleanupInterval = setInterval(() => {
      setAlerts((currentAlerts) => {
        const now = new Date().getTime();
        return currentAlerts.filter(a => (now - new Date(a.timestamp).getTime()) < 30000);
      });
    }, 30000);

    return () => {
      isMounted = false;
      clearInterval(interval);
      clearInterval(cleanupInterval);
    };
  }, []);

  // 7. Health Check Polling
  useEffect(() => {
    let isMounted = true;
    
    const verifyHealth = async () => {
      const isOnline = await checkApiHealth();
      if (isMounted) setIsConnected(isOnline);
    };

    verifyHealth(); // Initial check
    const healthInterval = setInterval(verifyHealth, 5000); // Poll every 5 seconds

    return () => {
      isMounted = false;
      clearInterval(healthInterval);
    };
  }, []);

  // 6. Provide the array structure page.tsx / UI expects
  const rollers: Roller[] = Object.values(rollersState).map((r) => ({
    id: r.id,
    name: r.name,
    status: r.status,
    temperature: r.temperatureHistory,
    vibration: r.vibrationHistory,
    speed: r.speedHistory,
    rul: r.remaining_life
  })).sort((a, b) => a.id.localeCompare(b.id)); // ensure sequential RLR-001 -> 005 order

  const timeline = calculateFailureTimeline(rollers);

  return { rollers, alerts, isError: !isConnected, triggerSimulation, timeline, activeSimulation };
}

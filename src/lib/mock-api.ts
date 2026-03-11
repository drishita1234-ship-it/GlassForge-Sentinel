
export type RollerStatus = 'healthy' | 'warning' | 'critical';

export interface Roller {
  id: string;
  name: string;
  status: RollerStatus;
  temperature: number[];
  vibration: number[];
  speed: number[];
  rul: number; // Remaining Useful Life in hours
}

export interface Alert {
  id: string;
  rollerId: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  timestamp: string;
}

interface RollerBaseline {
  baseTemp: number;
  baseVib: number;
  baseSpeed: number;
  decayRate: number;
}

const ROLLER_BASELINES: Record<string, RollerBaseline> = {
  'RLR-001': { baseTemp: 65, baseVib: 0.20, baseSpeed: 120, decayRate: 1.0 },
  'RLR-002': { baseTemp: 68, baseVib: 0.25, baseSpeed: 118, decayRate: 1.2 },
  'RLR-003': { baseTemp: 62, baseVib: 0.18, baseSpeed: 122, decayRate: 0.8 },
  'RLR-004': { baseTemp: 70, baseVib: 0.28, baseSpeed: 115, decayRate: 1.5 },
  'RLR-005': { baseTemp: 64, baseVib: 0.21, baseSpeed: 121, decayRate: 0.9 },
};

const ROLLERS_INITIAL: Roller[] = Array.from({ length: 5 }, (_, i) => {
  const id = `RLR-00${i + 1}`;
  const baseline = ROLLER_BASELINES[id];
  return {
    id,
    name: `Conveyor Roller ${i + 1}`,
    status: 'healthy',
    temperature: Array(7).fill(baseline.baseTemp),
    vibration: Array(7).fill(baseline.baseVib),
    speed: Array(7).fill(baseline.baseSpeed),
    rul: 450 + Math.random() * 100,
  };
});

let mockRollers = [...ROLLERS_INITIAL];
let mockAlerts: Alert[] = [];

// Helper to update a single roller's state
const updateRollerState = (roller: Roller): Roller => {
  if (roller.status === 'critical' && roller.rul <= 12) {
    // If it's a simulated failure that's already broken, keep it noisy/broken
    const newTemp = Math.max(80, Math.min(100, roller.temperature[6] + (Math.random() - 0.5) * 5));
    const newVib = Math.max(0.6, Math.min(1.5, roller.vibration[6] + (Math.random() - 0.5) * 0.2));
    const newSpeed = Math.max(0, roller.speed[6] - Math.random() * 5);
    return {
      ...roller,
      temperature: [...roller.temperature.slice(1), newTemp],
      vibration: [...roller.vibration.slice(1), newVib],
      speed: [...roller.speed.slice(1), newSpeed],
      rul: Math.max(0, roller.rul - 0.5), // Decays very fast
    };
  }

  const baseline = ROLLER_BASELINES[roller.id];
  const lastTemp = roller.temperature[roller.temperature.length - 1];
  const lastVib = roller.vibration[roller.vibration.length - 1];
  const lastSpeed = roller.speed[roller.speed.length - 1];

  // Random walk with mean reversion
  const tempDrift = (baseline.baseTemp - lastTemp) * 0.1 + (Math.random() - 0.5) * 2;
  const newTemp = lastTemp + tempDrift;

  const vibDrift = (baseline.baseVib - lastVib) * 0.1 + (Math.random() - 0.5) * 0.05;
  const newVib = Math.max(0, lastVib + vibDrift);

  const speedDrift = (baseline.baseSpeed - lastSpeed) * 0.1 + (Math.random() - 0.5) * 2;
  const newSpeed = Math.max(0, lastSpeed + speedDrift);

  // RUL decays based on stress
  const stressFactor = ((newTemp - 60) / 20) * ((newVib) / 0.2);
  const decayAmount = 0.01 * baseline.decayRate * Math.max(1, stressFactor);
  const newRul = Math.max(0, roller.rul - decayAmount);

  let newStatus: RollerStatus = 'healthy';
  if (newVib > 0.35 || newTemp > 78 || newRul < 50) {
    newStatus = 'critical';
  } else if (newVib > 0.28 || newTemp > 72 || newRul < 100) {
    newStatus = 'warning';
  }

  return {
    ...roller,
    status: newStatus,
    temperature: [...roller.temperature.slice(1), newTemp],
    vibration: [...roller.vibration.slice(1), newVib],
    speed: [...roller.speed.slice(1), newSpeed],
    rul: newRul,
  };
};

export const mockBackend = {
  getRollers: async (): Promise<Roller[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Step the simulation for all rollers before returning
        mockRollers = mockRollers.map(updateRollerState);
        resolve(mockRollers);
      }, 300);
    });
  },

  getRollerStatus: async (id: string): Promise<Roller | undefined> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const roller = mockRollers.find((r) => r.id === id);
        if (roller) {
          const update = updateRollerState(roller);
          mockRollers = mockRollers.map(r => r.id === id ? update : r);
          resolve(update);
        } else {
          resolve(undefined);
        }
      }, 300);
    });
  },

  getAlerts: async (): Promise<Alert[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockAlerts), 200);
    });
  },

  simulateFailure: async (scenario: string): Promise<{ success: boolean; data: any }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Find a random healthy roller and break it
        const target = mockRollers.find(r => r.status === 'healthy') || mockRollers[0];
        const updated = mockRollers.map(r => r.id === target.id ? { 
          ...r, 
          status: 'critical' as RollerStatus,
          vibration: Array.from({length: 7}, () => 0.8 + Math.random()),
          temperature: Array.from({length: 7}, () => 85 + Math.random() * 10),
          rul: 12
        } : r);
        mockRollers = updated;
        
        const newAlert: Alert = {
          id: Math.random().toString(36).substr(2, 9),
          rollerId: target.id,
          severity: 'critical',
          message: `Simulation Triggered: ${scenario} on ${target.id}`,
          timestamp: new Date().toLocaleTimeString(),
        };
        mockAlerts = [newAlert, ...mockAlerts].slice(0, 10);
        
        resolve({
          success: true,
          data: {
            degradation: Array.from({ length: 10 }, (_, i) => ({ time: i, value: i * 0.1 + Math.random() * 0.2 })),
          },
        });
      }, 1000);
    });
  },
};

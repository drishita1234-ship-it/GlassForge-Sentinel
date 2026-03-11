
export type RollerStatus = 'healthy' | 'warning' | 'critical' | 'propagated risk';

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

const ROLLERS_INITIAL: Roller[] = Array.from({ length: 5 }, (_, i) => ({
  id: `RLR-00${i + 1}`,
  name: `Conveyor Roller ${i + 1}`,
  status: 'healthy',
  temperature: [65, 66, 64, 67, 68, 65, 66],
  vibration: [0.2, 0.22, 0.19, 0.21, 0.2, 0.23, 0.21],
  speed: [120, 122, 119, 121, 120, 123, 121],
  rul: 450 + Math.random() * 100,
}));

let mockRollers = [...ROLLERS_INITIAL];
let mockAlerts: Alert[] = [];

export const mockBackend = {
  getRollers: async (): Promise<Roller[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockRollers), 300);
    });
  },

  getRollerStatus: async (id: string): Promise<Roller | undefined> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const roller = mockRollers.find((r) => r.id === id);
        if (roller) {
          // Add some jitter to real-time data
          const update = {
            ...roller,
            temperature: [...roller.temperature.slice(1), 60 + Math.random() * 20],
            vibration: [...roller.vibration.slice(1), 0.15 + Math.random() * 0.2],
            speed: [...roller.speed.slice(1), 115 + Math.random() * 10],
            rul: Math.max(0, roller.rul - 0.01), // Slowly decreasing RUL
          };
          // Randomly trigger warning/critical states based on vibration/temp for simulation feel
          if (update.vibration[update.vibration.length - 1] > 0.35 || update.temperature[update.temperature.length - 1] > 78) {
             update.status = 'critical';
          } else if (update.vibration[update.vibration.length - 1] > 0.28 || update.temperature[update.temperature.length - 1] > 72) {
             update.status = 'warning';
          } else {
             update.status = 'healthy';
          }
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

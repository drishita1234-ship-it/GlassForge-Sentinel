import { useState, useEffect, useRef } from 'react';
import { SensorData } from '../lib/api/predict';

export function useSensorStream() {
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  
  // Keep track of base values to simulate gradual degradation
  const baseValues = useRef({
    temperature: 450, // Starts in the middle of 420-520
    vibration: 0.2, // Starts low 0.1-1.0
    wear: 0.1, // Starts low 0-1
  });

  useEffect(() => {
    // Generate initial data immediately so we don't wait 2 seconds for the first render
    generateData();

    const interval = setInterval(() => {
      generateData();
    }, 2000); // Every 2 seconds

    function generateData() {
      // 1. Gradual Degradation
      // Slowly increase base values over time
      baseValues.current.temperature += Math.random() * 0.5;
      baseValues.current.vibration += Math.random() * 0.005;
      baseValues.current.wear += Math.random() * 0.002;

      // Cap the base values to keep them somewhat realistic before a total failure
      if (baseValues.current.temperature > 515) baseValues.current.temperature = 515;
      if (baseValues.current.vibration > 0.95) baseValues.current.vibration = 0.95;
      if (baseValues.current.wear > 0.98) baseValues.current.wear = 0.98;

      // 2. Occasional Anomalies
      // 5% chance of an anomaly spike in this tick
      const isAnomaly = Math.random() < 0.05;

      // 3. Generate Current Reading
      // Add noise to base values and handle spikes
      const currentTemp = isAnomaly 
        ? baseValues.current.temperature + 20 + Math.random() * 30 // Spike
        : baseValues.current.temperature + (Math.random() * 4 - 2); // Normal noise

      const currentVibration = isAnomaly
        ? Math.min(1.0, baseValues.current.vibration + 0.3 + Math.random() * 0.2) // Spike
        : Math.max(0.1, baseValues.current.vibration + (Math.random() * 0.04 - 0.02)); // Normal noise

      // Other values with random fluctuations within ranges
      const rpm = 110 + Math.random() * 15; // 110-125
      const load = Math.max(0, Math.min(1, 0.4 + Math.random() * 0.3 + (isAnomaly ? 0.2 : 0))); // Normal ~0.4-0.7, Spike higher
      
      // Calculate thermal stress based on temperature (0-1 range)
      // If temp is 420, stress is 0. If temp is 520, stress is 1.
      const thermal_stress = Math.max(0, Math.min(1, (currentTemp - 420) / 100));
      
      const vibration_spike = isAnomaly ? 1 : 0;

      const newData: SensorData = {
        temperature: Number(currentTemp.toFixed(2)),
        vibration: Number(currentVibration.toFixed(4)),
        rpm: Number(rpm.toFixed(2)),
        load: Number(load.toFixed(4)),
        wear: Number(baseValues.current.wear.toFixed(4)),
        thermal_stress: Number(thermal_stress.toFixed(4)),
        vibration_spike,
      };

      setSensorData(newData);
    }

    return () => clearInterval(interval);
  }, []);

  return sensorData;
}

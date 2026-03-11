import { useState, useCallback, useEffect } from 'react';
import useWebSocket, { ReadyState } from 'react-use-websocket';
import { SensorData, PredictionResponse } from '../lib/api/predict';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://127.0.0.1:8000/ws/predict";

export interface BatchPredictionRequest {
  id: string; // Used to identify the roller (e.g., "RLR-001")
  temperature: number;
  vibration: number;
  rpm: number;
  load: number;
  wear: number;
  thermal_stress: number;
  vibration_spike: number;
}

export interface PredictionResult extends PredictionResponse {
  id: string; // Echoes back the identifier
}

export function usePredictionStream() {
  const [predictions, setPredictions] = useState<Record<string, PredictionResult>>({});

  const { sendJsonMessage, lastJsonMessage, readyState } = useWebSocket<PredictionResult | PredictionResult[]>(WS_URL, {
    share: true, // Only open one connection per application
    shouldReconnect: () => true,
    reconnectInterval: 3000,
    reconnectAttempts: 10,
  });

  // Handle incoming streams
  useEffect(() => {
    if (lastJsonMessage) {
      setPredictions(prev => {
        const next = { ...prev };
        const results = Array.isArray(lastJsonMessage) ? lastJsonMessage : [lastJsonMessage];
        
        results.forEach(res => {
          if (res.id) {
            next[res.id] = res;
          }
        });
        
        return next;
      });
    }
  }, [lastJsonMessage]);

  const sendSensorData = useCallback((data: BatchPredictionRequest[]) => {
    if (readyState === ReadyState.OPEN) {
      sendJsonMessage(data);
    }
  }, [sendJsonMessage, readyState]);

  const isConnected = readyState === ReadyState.OPEN;

  return { predictions, sendSensorData, isConnected };
}

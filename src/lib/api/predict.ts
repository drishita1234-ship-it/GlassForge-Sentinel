export interface SensorData {
  temperature: number;
  vibration: number;
  rpm: number;
  load: number;
  wear: number;
  thermal_stress: number;
  vibration_spike: number;
}

export interface PredictionResponse {
  anomaly: number;
  remaining_life: number;
  health_score: number;
  status: "Healthy" | "Warning" | "Critical";
}

// Fallback to localhost if the environment variable isn't set
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

/**
 * Calls the FastAPI predictive maintenance endpoint to evaluate roller health.
 * 
 * @param sensorData Current readings from the roller sensors
 * @returns A promise that resolves to the prediction results
 */
export async function predictRollerHealth(
  sensorData: SensorData
): Promise<PredictionResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(sensorData),
    });

    if (!response.ok) {
      // Attempt to parse the error message from the API
      let errorMessage = response.statusText;
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = typeof errorData.detail === 'string' 
            ? errorData.detail 
            : JSON.stringify(errorData.detail);
        }
      } catch (e) {
        // If parsing JSON fails, fallback to text
        const text = await response.text().catch(() => "");
        if (text) errorMessage = text;
      }
      
      throw new Error(`API Error (${response.status}): ${errorMessage}`);
    }

    const data: PredictionResponse = await response.json();
    return data;
  } catch (error) {
    console.error("Error predicting roller health:", error);
    // Re-throw so the UI component can handle the error state 
    // (e.g., by showing a toast notification)
    throw error;
  }
}

/**
 * Pings the FastAPI /health endpoint to verify the backend is online.
 * @returns A boolean representing connection status
 */
export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (response.ok) {
      const data = await response.json();
      return data.status === 'online';
    }
    return false;
  } catch (error) {
    return false;
  }
}

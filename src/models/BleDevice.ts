export interface BleDevice {
  id: string;
  name: string | null;
  rssi: number | null;
  isConnected: boolean;
  batteryLevel?: number;
  firmwareVersion?: string;
}

export interface SessionData {
  id: string;
  startTime: Date;
  endTime?: Date;
  walkDuration: number; // seconds
  groundedDuration: number; // seconds
  connectionLevel: number; // 0-100
  avgSignalStrength: number; // dBm
  notes?: string;
}

export interface HealthMetrics {
  heartRate?: number;
  steps?: number;
  calories?: number;
  spO2?: number;
  timestamp: Date;
}

export type BleState = 'idle' | 'scanning' | 'connecting' | 'connected' | 'error';

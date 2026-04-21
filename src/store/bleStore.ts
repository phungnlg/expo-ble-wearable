import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BleDevice, BleState, SessionData, HealthMetrics } from '../models/BleDevice';
import { bleService } from '../services/BleService';

interface BleStore {
  bleState: BleState;
  scannedDevices: BleDevice[];
  connectedDevice: BleDevice | null;
  heartRate: number | null;
  sessions: SessionData[];
  currentSession: Partial<SessionData> | null;
  error: string | null;

  startScan: () => void;
  stopScan: () => void;
  connectDevice: (deviceId: string) => Promise<void>;
  disconnect: () => Promise<void>;
  startSession: () => void;
  endSession: (notes?: string) => Promise<void>;
  loadSessions: () => Promise<void>;
  clearError: () => void;
}

export const useBleStore = create<BleStore>((set, get) => ({
  bleState: 'idle',
  scannedDevices: [],
  connectedDevice: null,
  heartRate: null,
  sessions: [],
  currentSession: null,
  error: null,

  startScan: () => {
    set({ bleState: 'scanning', scannedDevices: [], error: null });
    bleService.startScan(
      (device) => {
        set((state) => ({
          scannedDevices: state.scannedDevices.some((d) => d.id === device.id)
            ? state.scannedDevices
            : [...state.scannedDevices, device],
        }));
      },
      (error) => {
        set({ bleState: 'error', error: error.message });
      }
    );

    // Auto-stop after 15s
    setTimeout(() => {
      bleService.stopScan();
      const { bleState } = get();
      if (bleState === 'scanning') set({ bleState: 'idle' });
    }, 15000);
  },

  stopScan: () => {
    bleService.stopScan();
    set({ bleState: 'idle' });
  },

  connectDevice: async (deviceId: string) => {
    set({ bleState: 'connecting', error: null });
    try {
      bleService.stopScan();
      const device = await bleService.connect(deviceId);
      set({ connectedDevice: device, bleState: 'connected' });

      // Subscribe to heart rate
      await bleService.subscribeHeartRate((metrics: HealthMetrics) => {
        set({ heartRate: metrics.heartRate ?? null });
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Connection failed';
      set({ bleState: 'error', error: msg });
    }
  },

  disconnect: async () => {
    await bleService.disconnect();
    set({ connectedDevice: null, bleState: 'idle', heartRate: null });
  },

  startSession: () => {
    set({ currentSession: { startTime: new Date() } });
  },

  endSession: async (notes?: string) => {
    const { currentSession } = get();
    if (!currentSession?.startTime) return;

    const data = await bleService.readSessionData();
    const session: SessionData = {
      id: Date.now().toString(),
      startTime: currentSession.startTime,
      endTime: new Date(),
      notes,
      ...data,
    };

    const sessions = [...get().sessions, session];
    set({ sessions, currentSession: null });
    await AsyncStorage.setItem('sessions', JSON.stringify(sessions));
  },

  loadSessions: async () => {
    const raw = await AsyncStorage.getItem('sessions');
    if (raw) {
      const sessions: SessionData[] = JSON.parse(raw).map((s: SessionData) => ({
        ...s,
        startTime: new Date(s.startTime),
        endTime: s.endTime ? new Date(s.endTime) : undefined,
      }));
      set({ sessions });
    }
  },

  clearError: () => set({ error: null }),
}));

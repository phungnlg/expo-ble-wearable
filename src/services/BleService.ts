import { BleManager, Device, State } from 'react-native-ble-plx';
import { Platform } from 'react-native';
import { BleDevice, HealthMetrics } from '../models/BleDevice';

// Well-known service UUIDs for wellness wearables
const WELLNESS_SERVICE_UUID = '0000180D-0000-1000-8000-00805F9B34FB'; // Heart Rate
const HEALTH_THERM_UUID = '00001809-0000-1000-8000-00805F9B34FB';
const CUSTOM_SERVICE_UUID = '0000ffff-0000-1000-8000-00805F9b34fb'; // ESP32 custom
const HR_CHARACTERISTIC_UUID = '00002A37-0000-1000-8000-00805F9B34FB';
const BATTERY_UUID = '00002A19-0000-1000-8000-00805F9B34FB';

class BleService {
  private manager: BleManager;
  private connectedDevice: Device | null = null;

  constructor() {
    this.manager = new BleManager();
  }

  async checkPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      // Android 12+ needs BLUETOOTH_SCAN and BLUETOOTH_CONNECT
      return true; // handled by expo-ble-plx plugin
    }
    return true;
  }

  async startScan(
    onDeviceFound: (device: BleDevice) => void,
    onError: (error: Error) => void
  ): Promise<void> {
    const state = await this.manager.state();
    if (state !== State.PoweredOn) {
      onError(new Error('Bluetooth is not enabled'));
      return;
    }

    this.manager.startDeviceScan(
      null, // scan all services
      { allowDuplicates: false },
      (error, device) => {
        if (error) {
          onError(error);
          return;
        }
        if (device && device.name) {
          onDeviceFound({
            id: device.id,
            name: device.name,
            rssi: device.rssi,
            isConnected: false,
          });
        }
      }
    );
  }

  stopScan(): void {
    this.manager.stopDeviceScan();
  }

  async connect(deviceId: string): Promise<BleDevice> {
    const device = await this.manager.connectToDevice(deviceId, {
      autoConnect: false,
      timeout: 10000,
    });
    await device.discoverAllServicesAndCharacteristics();
    this.connectedDevice = device;

    // Read battery level
    let batteryLevel: number | undefined;
    try {
      const batteryChar = await device.readCharacteristicForService(
        '0000180F-0000-1000-8000-00805F9B34FB',
        BATTERY_UUID
      );
      if (batteryChar.value) {
        const bytes = Buffer.from(batteryChar.value, 'base64');
        batteryLevel = bytes[0];
      }
    } catch {
      // battery service not available
    }

    return {
      id: device.id,
      name: device.name,
      rssi: device.rssi,
      isConnected: true,
      batteryLevel,
    };
  }

  async disconnect(): Promise<void> {
    if (this.connectedDevice) {
      await this.connectedDevice.cancelConnection();
      this.connectedDevice = null;
    }
  }

  async subscribeHeartRate(
    onData: (metrics: HealthMetrics) => void
  ): Promise<() => void> {
    if (!this.connectedDevice) throw new Error('No device connected');

    const subscription = this.connectedDevice.monitorCharacteristicForService(
      WELLNESS_SERVICE_UUID,
      HR_CHARACTERISTIC_UUID,
      (error, characteristic) => {
        if (error || !characteristic?.value) return;
        const bytes = Buffer.from(characteristic.value, 'base64');
        // HR measurement format per Bluetooth spec
        const flags = bytes[0];
        const hrValue = flags & 0x01 ? bytes.readUInt16LE(1) : bytes[1];
        onData({
          heartRate: hrValue,
          timestamp: new Date(),
        });
      }
    );

    return () => subscription.remove();
  }

  // Mock session data for demo (replace with actual GATT reads)
  async readSessionData(): Promise<{ walkDuration: number; groundedDuration: number; connectionLevel: number; avgSignalStrength: number }> {
    // In production: read from custom GATT characteristics
    return {
      walkDuration: Math.floor(Math.random() * 1800) + 600,
      groundedDuration: Math.floor(Math.random() * 1200) + 300,
      connectionLevel: Math.floor(Math.random() * 40) + 60,
      avgSignalStrength: -(Math.floor(Math.random() * 30) + 55),
    };
  }

  destroy(): void {
    this.manager.destroy();
  }
}

export const bleService = new BleService();

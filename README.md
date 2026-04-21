# expo-ble-wearable

React Native (Expo) POC connecting to a custom BLE wellness hardware device. Demonstrates full BLE integration: scanning, connecting, GATT characteristic reading, real-time heart rate subscription, and session data sync.

## Features

- **BLE Scanning** - Discover nearby BLE devices with RSSI-based signal display
- **Device Connection** - Secure BLE connect with service/characteristic discovery
- **Heart Rate Monitor** - Real-time heart rate via GATT notification subscription (Bluetooth Heart Rate Service 0x180D)
- **Battery Level** - Read device battery via standard Battery Service (0x180F)
- **Session Tracking** - Manual Start/End Walk flow with session data sync from device
- **Session Summary** - Walk duration, grounded duration, connection level, signal strength
- **Session History** - Persistent history via AsyncStorage
- **Mock Mode** - Demo mode without physical hardware

## Tech Stack

- React Native + Expo (SDK 52)
- TypeScript
- react-native-ble-plx (BLE communication)
- Zustand (state management)
- AsyncStorage (persistence)
- Expo Router (navigation)

## BLE Architecture

```
BleService (singleton)
  ├── startScan() - BleManager.startDeviceScan()
  ├── connect() - connectToDevice + discoverAllServicesAndCharacteristics
  ├── subscribeHeartRate() - monitorCharacteristicForService (0x180D / 0x2A37)
  └── readSessionData() - custom GATT reads for session metrics

bleStore (Zustand)
  ├── bleState: idle | scanning | connecting | connected | error
  ├── scannedDevices[]
  ├── connectedDevice
  ├── heartRate (live)
  ├── sessions[] (persisted)
  └── currentSession
```

## Relevant Jobs

- Flutter/RN BLE wellness hardware apps
- ESP32 WiFi provisioning via BLE
- Custom hardware SDK integration
- Wearable health data sync apps

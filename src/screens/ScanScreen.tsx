import React, { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useBleStore } from '../store/bleStore';

export default function ScanScreen() {
  const { bleState, scannedDevices, startScan, stopScan, connectDevice, error } = useBleStore();

  useEffect(() => {
    startScan();
    return () => stopScan();
  }, []);

  const handleConnect = async (deviceId: string) => {
    await connectDevice(deviceId);
    router.replace('/home');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Find Your Device</Text>
      <Text style={styles.subtitle}>
        {bleState === 'scanning' ? 'Scanning for nearby devices...' : 'Tap a device to connect'}
      </Text>

      {bleState === 'scanning' && <ActivityIndicator color="#14b8a6" size="large" style={styles.spinner} />}

      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={scannedDevices}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.deviceCard}
            onPress={() => handleConnect(item.id)}
            disabled={bleState === 'connecting'}
          >
            <View style={styles.deviceInfo}>
              <Text style={styles.deviceName}>{item.name ?? 'Unknown Device'}</Text>
              <Text style={styles.deviceId}>{item.id.slice(0, 8)}...</Text>
            </View>
            <View style={styles.rssiContainer}>
              <Text style={styles.rssi}>{item.rssi} dBm</Text>
              <Text style={styles.connectBtn}>Connect</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          bleState !== 'scanning' ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No devices found</Text>
              <TouchableOpacity onPress={startScan} style={styles.retryBtn}>
                <Text style={styles.retryText}>Scan Again</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 20 },
  title: { color: '#f1f5f9', fontSize: 26, fontWeight: '700', marginTop: 60 },
  subtitle: { color: '#94a3b8', fontSize: 15, marginTop: 8, marginBottom: 24 },
  spinner: { marginBottom: 16 },
  error: { color: '#f87171', fontSize: 14, marginBottom: 16 },
  list: { gap: 12 },
  deviceCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  deviceInfo: { flex: 1 },
  deviceName: { color: '#f1f5f9', fontSize: 16, fontWeight: '600' },
  deviceId: { color: '#64748b', fontSize: 12, marginTop: 4 },
  rssiContainer: { alignItems: 'flex-end', gap: 6 },
  rssi: { color: '#64748b', fontSize: 12 },
  connectBtn: {
    backgroundColor: '#14b8a6',
    color: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    fontSize: 13,
    fontWeight: '600',
    overflow: 'hidden',
  },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#64748b', fontSize: 16 },
  retryBtn: {
    marginTop: 16,
    backgroundColor: '#14b8a6',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: { color: '#fff', fontWeight: '600' },
});

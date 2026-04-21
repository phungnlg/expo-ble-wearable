import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useBleStore } from '../store/bleStore';

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export default function HomeScreen() {
  const {
    connectedDevice, heartRate, currentSession, sessions,
    startSession, endSession, disconnect, loadSessions,
  } = useBleStore();

  useEffect(() => {
    loadSessions();
  }, []);

  if (!connectedDevice) {
    return (
      <View style={styles.container}>
        <Text style={styles.disconnectedText}>No device connected</Text>
        <TouchableOpacity style={styles.scanBtn} onPress={() => router.replace('/scan')}>
          <Text style={styles.scanBtnText}>Scan for Device</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const lastSession = sessions[sessions.length - 1];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Device Status */}
      <View style={styles.deviceCard}>
        <View style={styles.deviceHeader}>
          <View>
            <Text style={styles.deviceName}>{connectedDevice.name}</Text>
            <Text style={styles.connected}>Connected</Text>
          </View>
          {connectedDevice.batteryLevel !== undefined && (
            <Text style={styles.battery}>{connectedDevice.batteryLevel}%</Text>
          )}
        </View>
        {heartRate && (
          <View style={styles.hrContainer}>
            <Text style={styles.hrLabel}>Heart Rate</Text>
            <Text style={styles.hrValue}>{heartRate} <Text style={styles.hrUnit}>BPM</Text></Text>
          </View>
        )}
      </View>

      {/* Session Control */}
      {currentSession ? (
        <TouchableOpacity style={[styles.sessionBtn, styles.endBtn]} onPress={() => endSession()}>
          <Text style={styles.sessionBtnText}>End Walk</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.sessionBtn} onPress={startSession}>
          <Text style={styles.sessionBtnText}>Start Walk</Text>
        </TouchableOpacity>
      )}

      {/* Last Session Summary */}
      {lastSession && !currentSession && (
        <View style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Last Session</Text>
          <View style={styles.metricsRow}>
            <View style={styles.metric}>
              <Text style={styles.metricValue}>{formatDuration(lastSession.walkDuration)}</Text>
              <Text style={styles.metricLabel}>Walk Duration</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricValue}>{formatDuration(lastSession.groundedDuration)}</Text>
              <Text style={styles.metricLabel}>Grounded</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricValue}>{lastSession.connectionLevel}%</Text>
              <Text style={styles.metricLabel}>Connection</Text>
            </View>
          </View>
        </View>
      )}

      {/* Session History */}
      {sessions.length > 0 && (
        <View style={styles.historyCard}>
          <Text style={styles.sectionTitle}>Session History ({sessions.length})</Text>
          {sessions.slice(-5).reverse().map((session) => (
            <View key={session.id} style={styles.historyItem}>
              <Text style={styles.historyDate}>{new Date(session.startTime).toLocaleDateString()}</Text>
              <Text style={styles.historyDuration}>{formatDuration(session.walkDuration)}</Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity style={styles.disconnectBtn} onPress={disconnect}>
        <Text style={styles.disconnectText}>Disconnect</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  disconnectedText: { color: '#94a3b8', fontSize: 18, textAlign: 'center', marginTop: 100 },
  scanBtn: { backgroundColor: '#14b8a6', padding: 14, borderRadius: 10, margin: 24, alignItems: 'center' },
  scanBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  deviceCard: {
    backgroundColor: '#1e293b', borderRadius: 16, padding: 20,
    borderWidth: 1, borderColor: '#334155',
  },
  deviceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  deviceName: { color: '#f1f5f9', fontSize: 18, fontWeight: '700' },
  connected: { color: '#4ade80', fontSize: 13, marginTop: 4 },
  battery: { color: '#fbbf24', fontSize: 14 },
  hrContainer: { marginTop: 16, alignItems: 'center' },
  hrLabel: { color: '#64748b', fontSize: 13 },
  hrValue: { color: '#f87171', fontSize: 48, fontWeight: '700' },
  hrUnit: { fontSize: 20, color: '#94a3b8' },
  sessionBtn: {
    backgroundColor: '#14b8a6', padding: 18, borderRadius: 14,
    alignItems: 'center',
  },
  endBtn: { backgroundColor: '#ef4444' },
  sessionBtnText: { color: '#fff', fontWeight: '700', fontSize: 18 },
  summaryCard: { backgroundColor: '#1e293b', borderRadius: 16, padding: 16 },
  sectionTitle: { color: '#94a3b8', fontSize: 13, fontWeight: '600', marginBottom: 12 },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  metric: { alignItems: 'center' },
  metricValue: { color: '#f1f5f9', fontSize: 20, fontWeight: '700' },
  metricLabel: { color: '#64748b', fontSize: 12, marginTop: 4 },
  historyCard: { backgroundColor: '#1e293b', borderRadius: 16, padding: 16 },
  historyItem: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#334155',
  },
  historyDate: { color: '#94a3b8', fontSize: 14 },
  historyDuration: { color: '#f1f5f9', fontSize: 14, fontWeight: '600' },
  disconnectBtn: { padding: 14, alignItems: 'center' },
  disconnectText: { color: '#64748b', fontSize: 14 },
});

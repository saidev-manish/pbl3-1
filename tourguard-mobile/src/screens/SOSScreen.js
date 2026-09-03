import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../theme';
import { AlertTriangle, Phone, X } from 'lucide-react-native';

export default function SOSScreen({ navigation }) {
  const [countdown, setCountdown] = useState(5);
  const [status, setStatus] = useState('confirm'); // confirm -> counting -> sent

  useEffect(() => {
    let timer;
    if (status === 'counting' && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (status === 'counting' && countdown === 0) {
      setStatus('sent');
    }
    return () => clearTimeout(timer);
  }, [countdown, status]);

  const handleSOS = () => {
    setStatus('counting');
  };

  const cancelSOS = () => {
    setStatus('confirm');
    setCountdown(5);
    navigation.goBack();
  };

  if (status === 'sent') {
    return (
      <View style={[styles.container, { backgroundColor: COLORS.danger }]}>
        <View style={styles.sentCard}>
          <AlertTriangle color={COLORS.danger} size={64} />
          <Text style={styles.sentTitle}>EMERGENCY REQUEST SENT</Text>
          
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Incident</Text>
            <Text style={styles.infoValue}>TG-INC-2026-000241</Text>
          </View>
          
          <Text style={styles.statusText}>Your location was shared with: Authorized Emergency Response Team</Text>
          
          <View style={styles.timeline}>
            <Text style={styles.timelineActive}>• SOS ACTIVATED</Text>
            <Text style={styles.timelineActive}>• REQUEST RECEIVED</Text>
            <Text style={styles.timelinePending}>• AUTHORITY NOTIFIED</Text>
          </View>
          
          <TouchableOpacity style={styles.safeButton} onPress={() => navigation.goBack()}>
            <Text style={styles.safeButtonText}>I AM SAFE NOW (CANCEL)</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.closeButton} onPress={cancelSOS}>
        <X color={COLORS.text} size={32} />
      </TouchableOpacity>
      
      <Text style={styles.header}>Emergency SOS</Text>
      <Text style={styles.desc}>This will instantly share your live location with authorities and emergency contacts.</Text>
      
      {status === 'confirm' ? (
        <View style={styles.actionArea}>
          <TouchableOpacity style={styles.bigSosButton} onPress={handleSOS}>
            <Text style={styles.bigSosText}>SLIDE OR PRESS TO ACTIVATE</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.actionArea}>
          <View style={styles.countdownCircle}>
            <Text style={styles.countdownText}>{countdown}</Text>
          </View>
          <Text style={styles.countdownSub}>Sending in {countdown} seconds...</Text>
          <TouchableOpacity style={styles.cancelButton} onPress={cancelSOS}>
            <Text style={styles.cancelButtonText}>CANCEL</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.quickCall}>
        <TouchableOpacity style={styles.callButton}>
          <Phone color={COLORS.surface} size={24} />
          <Text style={styles.callText}>Call Police (100)</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.lg, justifyContent: 'center' },
  closeButton: { position: 'absolute', top: 60, right: 24, zIndex: 10 },
  header: { fontSize: 32, fontWeight: 'bold', color: COLORS.danger, textAlign: 'center', marginBottom: SIZES.sm },
  desc: { fontSize: 16, color: COLORS.textLight, textAlign: 'center', marginBottom: SIZES.xxl, paddingHorizontal: SIZES.lg },
  actionArea: { height: 300, alignItems: 'center', justifyContent: 'center' },
  bigSosButton: { width: 250, height: 250, borderRadius: 125, backgroundColor: COLORS.danger, alignItems: 'center', justifyContent: 'center', ...SHADOWS.medium },
  bigSosText: { color: COLORS.surface, fontSize: 18, fontWeight: 'bold', textAlign: 'center', padding: SIZES.lg },
  countdownCircle: { width: 200, height: 200, borderRadius: 100, backgroundColor: COLORS.warning, alignItems: 'center', justifyContent: 'center' },
  countdownText: { fontSize: 72, fontWeight: 'bold', color: COLORS.surface },
  countdownSub: { fontSize: 18, color: COLORS.warning, fontWeight: 'bold', marginTop: SIZES.lg, marginBottom: SIZES.xl },
  cancelButton: { backgroundColor: COLORS.surface, paddingHorizontal: SIZES.xxl, paddingVertical: SIZES.md, borderRadius: 24, ...SHADOWS.small },
  cancelButtonText: { color: COLORS.text, fontWeight: 'bold', fontSize: 16 },
  quickCall: { position: 'absolute', bottom: 40, left: 24, right: 24 },
  callButton: { backgroundColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: SIZES.lg, borderRadius: 16 },
  callText: { color: COLORS.surface, fontSize: 18, fontWeight: 'bold', marginLeft: SIZES.md },
  sentCard: { backgroundColor: COLORS.surface, borderRadius: 24, padding: SIZES.xl, alignItems: 'center', ...SHADOWS.medium },
  sentTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.danger, marginTop: SIZES.md, marginBottom: SIZES.xl, textAlign: 'center' },
  infoBox: { backgroundColor: COLORS.background, padding: SIZES.md, borderRadius: 12, width: '100%', marginBottom: SIZES.lg },
  infoLabel: { fontSize: 12, color: COLORS.textLight, textTransform: 'uppercase' },
  infoValue: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginTop: 4 },
  statusText: { fontSize: 14, color: COLORS.text, textAlign: 'center', marginBottom: SIZES.xl },
  timeline: { width: '100%', marginBottom: SIZES.xl },
  timelineActive: { fontSize: 14, fontWeight: 'bold', color: COLORS.success, marginBottom: 8 },
  timelinePending: { fontSize: 14, fontWeight: 'bold', color: COLORS.textLight, opacity: 0.5 },
  safeButton: { backgroundColor: COLORS.background, borderWidth: 2, borderColor: COLORS.success, padding: SIZES.md, borderRadius: 16, width: '100%', alignItems: 'center' },
  safeButtonText: { color: COLORS.success, fontWeight: 'bold', fontSize: 14 },
});

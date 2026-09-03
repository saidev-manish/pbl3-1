import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../theme';
import { QrCode, ShieldCheck, Share2, Upload, FileText, CheckCircle2 } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { supabase } from '../lib/supabase';

export default function DigitalIdScreen() {
  const [user, setUser] = useState(null);
  const [kycStatus, setKycStatus] = useState('Pending');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({ email: session.user.email, name: session.user.user_metadata?.name || 'User' });
      }
    });
  }, []);

  const handleConnectDigilocker = () => {
    setUploading(true);
    // Simulate OAuth redirect and API fetch from DigiLocker
    setTimeout(() => {
      setUploading(false);
      setKycStatus('Verified via DigiLocker');
    }, 2500);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100, alignItems: 'center' }}>
      <Text style={styles.header}>Digital ID</Text>
      
      <View style={styles.idCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.brandName}>TOURGUARD</Text>
          <View style={[styles.badge, kycStatus.includes('Verified') ? styles.badgeVerified : styles.badgePending]}>
            {kycStatus.includes('Verified') ? <ShieldCheck color={COLORS.success} size={16} /> : <FileText color={COLORS.warning} size={16} />}
            <Text style={[styles.badgeText, { color: kycStatus.includes('Verified') ? COLORS.success : COLORS.warning }]}>
              {kycStatus.includes('Verified') ? 'VERIFIED' : 'PENDING'}
            </Text>
          </View>
        </View>
        
        <View style={styles.cardBody}>
          <View>
            <Text style={styles.label}>Tourist Name</Text>
            <Text style={styles.value}>{user?.name || 'Loading...'}</Text>
          </View>
          <View style={{ marginTop: SIZES.md }}>
            <Text style={styles.label}>ID Number</Text>
            <Text style={styles.value}>TOUR-IND-2026-8X92K</Text>
          </View>
          <View style={{ marginTop: SIZES.md }}>
            <Text style={styles.label}>Valid Until</Text>
            <Text style={styles.value}>15 August 2026</Text>
          </View>
        </View>
        
        <View style={styles.qrContainer}>
          <QrCode color={COLORS.primary} size={120} opacity={kycStatus.includes('Verified') ? 1 : 0.2} />
          <Text style={styles.qrHint}>
            {kycStatus.includes('Verified') ? 'Scan for verification' : 'Complete KYC to unlock your QR'}
          </Text>
        </View>
      </View>

      {!kycStatus.includes('Verified') ? (
        <View style={styles.kycCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <FileText color="#0066ff" size={20} />
            <Text style={styles.kycTitle}>Connect DigiLocker</Text>
          </View>
          <Text style={styles.kycDesc}>
            Securely connect your DigiLocker account to automatically fetch and verify your official Aadhar or Passport details.
          </Text>
          <TouchableOpacity 
            style={styles.uploadButton} 
            onPress={handleConnectDigilocker}
            disabled={uploading}
          >
            {uploading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <ShieldCheck color="#fff" size={18} />
                <Text style={styles.uploadText}>Connect Account</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.kycVerifiedCard}>
          <CheckCircle2 color="#10b981" size={40} />
          <Text style={styles.kycVerifiedTitle}>DigiLocker Connected</Text>
          <Text style={styles.kycVerifiedDesc}>Your official identity documents were successfully fetched and verified.</Text>
        </View>
      )}
      
      {kycStatus.includes('Verified') && (
        <TouchableOpacity style={styles.shareButton}>
          <Share2 color={COLORS.surface} size={20} />
          <Text style={styles.shareText}>SHARE ID</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.lg },
  header: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary, marginBottom: SIZES.xl, marginTop: SIZES.xl, alignSelf: 'flex-start' },
  idCard: {
    backgroundColor: COLORS.surface,
    width: '100%',
    borderRadius: 20,
    padding: SIZES.xl,
    marginBottom: SIZES.xl,
    ...SHADOWS.medium,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.xl,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SIZES.md,
  },
  brandName: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary, letterSpacing: 2 },
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeVerified: { backgroundColor: 'rgba(16, 185, 129, 0.1)' },
  badgePending: { backgroundColor: 'rgba(245, 158, 11, 0.1)' },
  badgeText: { fontSize: 12, fontWeight: 'bold', marginLeft: 4 },
  cardBody: { marginBottom: SIZES.xl },
  label: { fontSize: 12, color: COLORS.textLight, textTransform: 'uppercase', letterSpacing: 1 },
  value: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginTop: 4 },
  qrContainer: { alignItems: 'center', justifyContent: 'center', padding: SIZES.lg, backgroundColor: COLORS.background, borderRadius: 16 },
  qrHint: { fontSize: 12, color: COLORS.textLight, marginTop: SIZES.sm },
  shareButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: SIZES.md,
    paddingHorizontal: SIZES.xl,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: SIZES.sm,
    ...SHADOWS.small,
  },
  shareText: { color: COLORS.surface, fontSize: 16, fontWeight: 'bold', marginLeft: SIZES.sm, letterSpacing: 1 },
  
  // KYC Styles
  kycCard: {
    backgroundColor: '#f0f7ff',
    borderWidth: 2,
    borderColor: '#0066ff',
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: SIZES.lg,
    width: '100%',
    alignItems: 'center',
    marginBottom: SIZES.xl,
  },
  kycTitle: { color: '#0066ff', fontSize: 18, fontWeight: 'bold', marginLeft: 8 },
  kycDesc: { color: '#555', fontSize: 14, textAlign: 'center', marginBottom: SIZES.lg },
  uploadButton: {
    backgroundColor: '#0066ff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  uploadText: { color: '#fff', fontWeight: 'bold', marginLeft: 8 },
  
  kycVerifiedCard: {
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#10b981',
    borderRadius: 16,
    padding: SIZES.lg,
    width: '100%',
    alignItems: 'center',
    marginBottom: SIZES.xl,
  },
  kycVerifiedTitle: { color: '#065f46', fontSize: 18, fontWeight: 'bold', marginTop: 8 },
  kycVerifiedDesc: { color: '#047857', fontSize: 14, marginTop: 4, textAlign: 'center' },
});

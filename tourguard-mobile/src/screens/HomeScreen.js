import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, FONTS, SHADOWS } from '../theme';
import { ShieldAlert, MapPin, Map, Bell, QrCode, Phone } from 'lucide-react-native';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>GOOD MORNING, MANISH</Text>
          <Text style={styles.status}>YOU ARE CURRENTLY SAFE</Text>
        </View>
        <TouchableOpacity style={styles.bellIcon}>
          <Bell color={COLORS.primary} size={24} />
        </TouchableOpacity>
      </View>

      <View style={styles.scoreCard}>
        <Text style={styles.scoreLabel}>Safety Score</Text>
        <Text style={styles.scoreValue}>87<Text style={styles.scoreSub}>/100</Text></Text>
        <Text style={styles.scoreDesc}>GOOD</Text>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Current Trip</Text>
          <Text style={styles.infoValue}>Northeast Explorer</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Current Zone</Text>
          <Text style={[styles.infoValue, { color: COLORS.success }]}>Safe Area</Text>
        </View>
      </View>

      <View style={styles.advisoryCard}>
        <ShieldAlert color={COLORS.warning} size={24} />
        <View style={styles.advisoryText}>
          <Text style={styles.advisoryTitle}>Nearby Advisory</Text>
          <Text style={styles.advisoryDesc}>Heavy rainfall reported 12 km away</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Map')}>
          <Map color={COLORS.primary} size={24} />
          <Text style={styles.actionText}>View Map</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Digital ID')}>
          <QrCode color={COLORS.primary} size={24} />
          <Text style={styles.actionText}>My ID</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <MapPin color={COLORS.primary} size={24} />
          <Text style={styles.actionText}>Share Loc</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Phone color={COLORS.primary} size={24} />
          <Text style={styles.actionText}>Contacts</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.sosButton} onPress={() => navigation.navigate('SOS')}>
        <Text style={styles.sosText}>EMERGENCY SOS</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SIZES.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: SIZES.xl,
    marginBottom: SIZES.xl,
  },
  greeting: {
    fontSize: 16,
    color: COLORS.textLight,
    fontWeight: '600',
    letterSpacing: 1,
  },
  status: {
    fontSize: 20,
    color: COLORS.success,
    fontWeight: 'bold',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  bellIcon: {
    padding: SIZES.xs,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    ...SHADOWS.small,
  },
  scoreCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: SIZES.lg,
    alignItems: 'center',
    marginBottom: SIZES.lg,
    ...SHADOWS.medium,
  },
  scoreLabel: {
    color: COLORS.surface,
    fontSize: 14,
    opacity: 0.8,
  },
  scoreValue: {
    color: COLORS.secondary,
    fontSize: 48,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  scoreSub: {
    fontSize: 24,
    color: COLORS.surface,
    opacity: 0.6,
  },
  scoreDesc: {
    color: COLORS.success,
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SIZES.lg,
  },
  infoBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: SIZES.md,
    borderRadius: 12,
    marginHorizontal: SIZES.xs,
    ...SHADOWS.small,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  advisoryCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SIZES.md,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: SIZES.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.warning,
    ...SHADOWS.small,
  },
  advisoryText: {
    marginLeft: SIZES.md,
  },
  advisoryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  advisoryDesc: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.md,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SIZES.xl,
  },
  actionButton: {
    backgroundColor: COLORS.surface,
    padding: SIZES.md,
    borderRadius: 12,
    alignItems: 'center',
    width: '23%',
    ...SHADOWS.small,
  },
  actionText: {
    fontSize: 10,
    color: COLORS.text,
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '500',
  },
  sosButton: {
    backgroundColor: COLORS.danger,
    padding: SIZES.lg,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: SIZES.lg,
    ...SHADOWS.medium,
  },
  sosText: {
    color: COLORS.surface,
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
});

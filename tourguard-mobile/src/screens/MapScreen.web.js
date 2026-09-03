import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MapPin, ShieldAlert, TriangleAlert, Navigation } from 'lucide-react-native';
import { COLORS, SIZES, SHADOWS } from '../theme';

export default function MapScreenWeb() {
  const [coords, setCoords] = useState(null);
  const [permissionState, setPermissionState] = useState('prompt');
  const [errorMsg, setErrorMsg] = useState('');

  const requestBrowserLocation = () => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCoords({
            lat: position.coords.latitude.toFixed(4),
            lng: position.coords.longitude.toFixed(4),
          });
          setPermissionState('granted');
        },
        (err) => {
          setErrorMsg('Location access permission was denied by browser.');
          setPermissionState('denied');
        }
      );
    } else {
      setErrorMsg('Geolocation is not supported by your browser.');
      setPermissionState('unsupported');
    }
  };

  useEffect(() => {
    requestBrowserLocation();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>LIVE LOCATION & MAP</Text>
        <Text style={styles.title}>
          {permissionState === 'granted' ? 'Live GPS Location Granted' : 'Location Permission Request'}
        </Text>
        <Text style={styles.description}>
          {permissionState === 'granted' 
            ? `Your active browser coordinates are Lat: ${coords?.lat}, Lng: ${coords?.lng}`
            : 'TourGuard needs live location permissions to show active safe zones and emergency position.'}
        </Text>
        {permissionState !== 'granted' && (
          <TouchableOpacity style={styles.requestBtn} onPress={requestBrowserLocation}>
            <Navigation size={16} color={COLORS.primary} />
            <Text style={styles.requestBtnText}>Request Browser Location</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.panel}>
        <View style={styles.row}>
          <MapPin color={COLORS.primary} size={20} />
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Current Coordinates</Text>
            <Text style={styles.rowBody}>
              {coords ? `Lat: ${coords.lat}, Lng: ${coords.lng}` : (errorMsg || 'Awaiting location permission...')}
            </Text>
          </View>
        </View>
        <View style={styles.row}>
          <ShieldAlert color={COLORS.success} size={20} />
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Safe Zone</Text>
            <Text style={styles.rowBody}>1.5 km perimeter around current position</Text>
          </View>
        </View>
        <View style={styles.row}>
          <TriangleAlert color={COLORS.danger} size={20} />
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>High Risk Area</Text>
            <Text style={styles.rowBody}>Avoid restricted boundary zone</Text>
          </View>
        </View>
      </View>

      <View style={styles.legendCard}>
        <Text style={styles.legendTitle}>Map Legend</Text>
        <View style={styles.legendRow}>
          <View style={[styles.dot, { backgroundColor: COLORS.success }]} />
          <Text style={styles.legendText}>Safe Zone</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.dot, { backgroundColor: COLORS.warning }]} />
          <Text style={styles.legendText}>Caution Zone</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.dot, { backgroundColor: COLORS.danger }]} />
          <Text style={styles.legendText}>High Risk</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SIZES.lg,
    gap: SIZES.lg,
  },
  hero: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: SIZES.xl,
    ...SHADOWS.medium,
  },
  kicker: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: SIZES.sm,
  },
  title: {
    color: COLORS.surface,
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 30,
  },
  description: {
    color: 'rgba(255, 255, 255, 0.84)',
    fontSize: 14,
    lineHeight: 20,
    marginTop: SIZES.sm,
  },
  requestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: SIZES.md,
    alignSelf: 'flex-start',
  },
  requestBtnText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  panel: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SIZES.lg,
    ...SHADOWS.small,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SIZES.md,
  },
  rowText: {
    marginLeft: SIZES.md,
    flex: 1,
  },
  rowTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  rowBody: {
    color: COLORS.textLight,
    fontSize: 13,
    marginTop: 2,
  },
  legendCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SIZES.lg,
    marginTop: 'auto',
    ...SHADOWS.small,
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SIZES.sm,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 13,
    color: COLORS.text,
  },
});
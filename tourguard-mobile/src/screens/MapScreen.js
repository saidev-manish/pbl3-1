import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import * as Location from 'expo-location';
import { COLORS, SIZES, SHADOWS } from '../theme';

export default function MapScreen() {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const requestPermissionAndFetchLocation = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);

      // 1. Request live location permission
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setErrorMsg('Location permission was denied. Please allow location access to view live tracking and safe zones.');
        setPermissionGranted(false);
        setLoading(false);
        return;
      }

      setPermissionGranted(true);

      // 2. Fetch current user location coordinates
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = currentLocation.coords;
      setLocation({
        latitude,
        longitude,
        latitudeDelta: 0.04,
        longitudeDelta: 0.02,
      });

      // 3. Watch location updates as user moves
      const locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (newLoc) => {
          setLocation((prev) => ({
            ...prev,
            latitude: newLoc.coords.latitude,
            longitude: newLoc.coords.longitude,
          }));
        }
      );

      setLoading(false);

      return () => {
        locationSubscription?.remove();
      };
    } catch (err) {
      console.error('Error requesting location permission:', err);
      setErrorMsg('Failed to get location. Please check device GPS settings.');
      setLoading(false);
    }
  };

  useEffect(() => {
    requestPermissionAndFetchLocation();
  }, []);

  // Default region fallback if location is still loading or denied
  const defaultRegion = {
    latitude: 26.1445,
    longitude: 91.7362,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  };

  const currentRegion = location || defaultRegion;

  if (loading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Requesting Location Permission...</Text>
      </View>
    );
  }

  if (!permissionGranted && errorMsg) {
    return (
      <View style={styles.centeredContainer}>
        <View style={styles.permissionCard}>
          <Text style={styles.permissionTitle}>📍 Location Permission Required</Text>
          <Text style={styles.permissionBody}>{errorMsg}</Text>
          <TouchableOpacity style={styles.permissionBtn} onPress={requestPermissionAndFetchLocation}>
            <Text style={styles.permissionBtnText}>Allow Live Location Access</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={currentRegion}
        showsUserLocation={true}
        showsMyLocationButton={true}
        showsCompass={true}
      >
        {location && (
          <>
            {/* Live User Position Marker */}
            <Marker
              coordinate={{ latitude: location.latitude, longitude: location.longitude }}
              title="Your Live Location"
              description="TourGuard Active Tracking"
            />

            {/* Live Safe Zone around User */}
            <Circle
              center={{ latitude: location.latitude, longitude: location.longitude }}
              radius={1500}
              fillColor="rgba(16, 185, 129, 0.2)"
              strokeColor={COLORS.success}
              strokeWidth={2}
            />

            {/* Demo Caution Zone */}
            <Circle
              center={{ latitude: location.latitude + 0.015, longitude: location.longitude + 0.015 }}
              radius={1000}
              fillColor="rgba(245, 158, 11, 0.2)"
              strokeColor={COLORS.warning}
              strokeWidth={2}
            />

            {/* Demo High Risk Zone */}
            <Circle
              center={{ latitude: location.latitude - 0.02, longitude: location.longitude + 0.01 }}
              radius={800}
              fillColor="rgba(239, 68, 68, 0.2)"
              strokeColor={COLORS.danger}
              strokeWidth={2}
            />
          </>
        )}
      </MapView>

      <View style={styles.overlay}>
        <View style={styles.alertBox}>
          <Text style={styles.alertTitle}>Live Security Zones</Text>
          <View style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: COLORS.success }]} />
            <Text style={styles.legendText}>Verified Safe Zone (1.5 km)</Text>
          </View>
          <View style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: COLORS.warning }]} />
            <Text style={styles.legendText}>Caution Area</Text>
          </View>
          <View style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: COLORS.danger }]} />
            <Text style={styles.legendText}>High Risk Warning Zone</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SIZES.lg,
  },
  loadingText: {
    marginTop: SIZES.md,
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  permissionCard: {
    backgroundColor: COLORS.surface,
    padding: SIZES.xl,
    borderRadius: 16,
    alignItems: 'center',
    maxWidth: 340,
    ...SHADOWS.medium,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.sm,
    textAlign: 'center',
  },
  permissionBody: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: SIZES.lg,
    lineHeight: 20,
  },
  permissionBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: SIZES.md,
    paddingHorizontal: SIZES.xl,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  permissionBtnText: {
    color: COLORS.surface,
    fontWeight: 'bold',
    fontSize: 15,
  },
  map: { width: '100%', height: '100%' },
  overlay: {
    position: 'absolute',
    bottom: SIZES.xl,
    left: SIZES.lg,
    right: SIZES.lg,
  },
  alertBox: {
    backgroundColor: COLORS.surface,
    padding: SIZES.md,
    borderRadius: 12,
    ...SHADOWS.medium,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: SIZES.sm,
    color: COLORS.text,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: COLORS.text,
  },
});

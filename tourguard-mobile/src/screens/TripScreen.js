import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../theme';
import { MapPin, Calendar, Clock } from 'lucide-react-native';

export default function TripScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Trip Management</Text>
      
      <View style={styles.tripCard}>
        <Text style={styles.tripTitle}>Northeast Explorer</Text>
        <Text style={styles.tripDates}>Oct 12 - Oct 25, 2026</Text>
        
        <View style={styles.timeline}>
          <View style={styles.timelineItem}>
            <View style={styles.timelineIcon}>
              <MapPin color={COLORS.success} size={16} />
            </View>
            <View style={styles.timelineContent}>
              <Text style={styles.timelineDest}>Guwahati (Current)</Text>
              <Text style={styles.timelineDetail}>Hotel Brahmaputra Ashok</Text>
            </View>
          </View>
          
          <View style={styles.timelineLine} />
          
          <View style={styles.timelineItem}>
            <View style={styles.timelineIcon}>
              <Clock color={COLORS.warning} size={16} />
            </View>
            <View style={styles.timelineContent}>
              <Text style={styles.timelineDest}>Shillong</Text>
              <Text style={styles.timelineDetail}>Arrival: Oct 15, 10:00 AM</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.lg },
  header: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary, marginBottom: SIZES.lg, marginTop: SIZES.xl },
  tripCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SIZES.lg,
    ...SHADOWS.medium,
  },
  tripTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  tripDates: { fontSize: 14, color: COLORS.textLight, marginTop: 4, marginBottom: SIZES.xl },
  timeline: { paddingLeft: SIZES.sm },
  timelineItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: SIZES.lg },
  timelineIcon: { 
    width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.background, 
    alignItems: 'center', justifyContent: 'center', zIndex: 2 
  },
  timelineContent: { marginLeft: SIZES.md },
  timelineDest: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  timelineDetail: { fontSize: 13, color: COLORS.textLight, marginTop: 4 },
  timelineLine: {
    position: 'absolute',
    left: 23,
    top: 32,
    bottom: -10,
    width: 2,
    backgroundColor: COLORS.border,
    zIndex: 1,
  }
});

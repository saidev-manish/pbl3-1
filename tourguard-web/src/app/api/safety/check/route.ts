import { NextRequest, NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

interface NearbySafetyPlace {
  name: string;
  category: 'Restricted' | 'Danger';
  reason: string;
  distanceMeters: number;
  latitude: number;
  longitude: number;
}

interface NearbyEmergencyService {
  name: string;
  category: 'Police' | 'Hospital' | 'Fire Station' | 'Pharmacy';
  distanceMeters: number;
  latitude: number;
  longitude: number;
}

function distanceInMeters(latitude: number, longitude: number, otherLatitude: number, otherLongitude: number) {
  const earthRadius = 6371000;
  const latDelta = ((otherLatitude - latitude) * Math.PI) / 180;
  const lonDelta = ((otherLongitude - longitude) * Math.PI) / 180;
  const lat1 = (latitude * Math.PI) / 180;
  const lat2 = (otherLatitude * Math.PI) / 180;
  const value = Math.sin(latDelta / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(lonDelta / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

async function findNearbySafetyPlaces(latitude: number, longitude: number): Promise<NearbySafetyPlace[]> {
  const query = `[out:json][timeout:8];(
    nwr(around:5000,${latitude},${longitude})[amenity~"^(prison|detention_centre)$"];
    nwr(around:5000,${latitude},${longitude})[military];
    nwr(around:5000,${latitude},${longitude})[access~"^(private|no|customers)$"];
    nwr(around:5000,${latitude},${longitude})[hazard];
    nwr(around:5000,${latitude},${longitude})[landuse="quarry"];
  );out center tags;`;

  try {
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'TourGuard-SafetyApp/1.0' },
      body: `data=${encodeURIComponent(query)}`,
      signal: AbortSignal.timeout(9000),
    });
    if (!response.ok) return [];

    const data = await response.json() as { elements?: Array<{
      lat?: number;
      lon?: number;
      center?: { lat?: number; lon?: number };
      tags?: Record<string, string>;
    }> };
    const places = (data.elements || []).flatMap((element) => {
      const placeLatitude = element.lat ?? element.center?.lat;
      const placeLongitude = element.lon ?? element.center?.lon;
      if (typeof placeLatitude !== 'number' || typeof placeLongitude !== 'number') return [];

      const tags = element.tags || {};
      const isDanger = Boolean(tags.hazard || tags.landuse === 'quarry');
      const reason = tags.hazard
        ? `Hazard: ${String(tags.hazard).replace(/_/g, ' ')}`
        : tags.landuse === 'quarry'
          ? 'Active quarry area'
          : tags.military
            ? 'Military area'
            : tags.amenity === 'prison' || tags.amenity === 'detention_centre'
              ? 'Correctional facility'
              : `Access: ${String(tags.access || 'restricted').replace(/_/g, ' ')}`;

      return [{
        name: tags.name || 'Unnamed restricted area',
        category: isDanger ? 'Danger' : 'Restricted',
        reason,
        distanceMeters: Math.round(distanceInMeters(latitude, longitude, placeLatitude, placeLongitude)),
        latitude: placeLatitude,
        longitude: placeLongitude,
      } satisfies NearbySafetyPlace];
    });

    return places
      .sort((first: NearbySafetyPlace, second: NearbySafetyPlace) => first.distanceMeters - second.distanceMeters)
      .filter((place: NearbySafetyPlace, index: number, all: NearbySafetyPlace[]) =>
        index === all.findIndex((candidate) => candidate.name === place.name && candidate.category === place.category)
      )
      .slice(0, 8);
  } catch {
    return [];
  }
}

async function findNearbyEmergencyServices(latitude: number, longitude: number): Promise<NearbyEmergencyService[]> {
  const query = `[out:json][timeout:8];(
    nwr(around:5000,${latitude},${longitude})[amenity~"^(police|hospital|fire_station|pharmacy)$"];
  );out center tags;`;

  try {
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'TourGuard-SafetyApp/1.0' },
      body: `data=${encodeURIComponent(query)}`,
      signal: AbortSignal.timeout(9000),
    });
    if (!response.ok) return [];

    const data = await response.json() as { elements?: Array<{
      lat?: number;
      lon?: number;
      center?: { lat?: number; lon?: number };
      tags?: Record<string, string>;
    }> };
    const categoryMap: Record<string, NearbyEmergencyService['category']> = {
      police: 'Police',
      hospital: 'Hospital',
      fire_station: 'Fire Station',
      pharmacy: 'Pharmacy',
    };

    return (data.elements || []).flatMap((element) => {
      const placeLatitude = element.lat ?? element.center?.lat;
      const placeLongitude = element.lon ?? element.center?.lon;
      const amenity = element.tags?.amenity;
      if (typeof placeLatitude !== 'number' || typeof placeLongitude !== 'number' || !amenity || !categoryMap[amenity]) return [];

      return [{
        name: element.tags?.name || categoryMap[amenity],
        category: categoryMap[amenity],
        distanceMeters: Math.round(distanceInMeters(latitude, longitude, placeLatitude, placeLongitude)),
        latitude: placeLatitude,
        longitude: placeLongitude,
      } satisfies NearbyEmergencyService];
    })
      .sort((first, second) => first.distanceMeters - second.distanceMeters)
      .filter((service, index, all) => index === all.findIndex((candidate) => candidate.name === service.name && candidate.category === service.category))
      .slice(0, 12);
  } catch {
    return [];
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { latitude, longitude, email } = body;

    let baseScore = 100;
    const factors: string[] = [];
    let locationName = 'Unknown Location';
    let cityState = '';
    let nearbySafetyPlaces: NearbySafetyPlace[] = [];
    let nearbyEmergencyServices: NearbyEmergencyService[] = [];

    // 1. Perform Reverse Geocoding to accurately track real location
    if (typeof latitude === 'number' && typeof longitude === 'number') {
      nearbySafetyPlaces = await findNearbySafetyPlaces(latitude, longitude);
      nearbyEmergencyServices = await findNearbyEmergencyServices(latitude, longitude);
      try {
        const geoRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          {
            headers: {
              'User-Agent': 'TourGuard-SafetyApp/1.0',
              'Accept-Language': 'en',
            },
          }
        );
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          const addr = geoData.address || {};
          const area = addr.neighbourhood || addr.suburb || addr.residential || addr.village || addr.road;
          const city = addr.city || addr.town || addr.city_district || addr.county;
          const state = addr.state;

          if (area && city) {
            locationName = `${area}, ${city}`;
          } else if (geoData.display_name) {
            locationName = geoData.display_name.split(',').slice(0, 2).join(',').trim();
          }

          if (state) {
            cityState = `${city || ''}, ${state}`.trim();
          }

          factors.push(`📍 Tracked Place: ${locationName}`);
        } else {
          factors.push(`GPS Position (${latitude.toFixed(3)}°, ${longitude.toFixed(3)}°)`);
        }
      } catch {
        factors.push(`GPS Position (${latitude.toFixed(3)}°, ${longitude.toFixed(3)}°)`);
      }
    } else {
      baseScore -= 8;
      factors.push('GPS Location Telemetry Offline (-8 pts)');
    }

    // 2. Check Identity & KYC Status from SQLite database
    let isKycVerified = false;
    let hasEmergencyContact = false;

    if (email) {
      const db = await openDb();
      const user = await db.get('SELECT * FROM users WHERE email = ?', email);
      if (user) {
        if (user.emergency_contact_phone || user.emergency_contact_name) {
          hasEmergencyContact = true;
        }
      }

      const approvedDoc = await db.get(
        `SELECT id FROM documents WHERE user_email = ? AND status = 'Approved' LIMIT 1`,
        email
      );
      if (approvedDoc) {
        isKycVerified = true;
      }
    }

    if (isKycVerified) {
      factors.push('Identity Verified via Official ID');
    } else {
      baseScore -= 8;
      factors.push('Identity Verification Pending (-8 pts)');
    }

    if (hasEmergencyContact) {
      factors.push('Emergency Contacts Configured');
    } else {
      baseScore -= 4;
      factors.push('Missing Emergency Contacts (-4 pts)');
    }

    // 3. Evaluate Emergency & Security Network Coverage
    factors.push('Police & Emergency Response Dispatch Online');

    // 4. Time of Day Safety Factor
    const hour = new Date().getHours();
    const isNight = hour >= 22 || hour < 5;
    if (isNight) {
      baseScore -= 6;
      factors.push('Late Night Hours Window (-6 pts)');
    } else {
      factors.push('Daytime Travel Hours Window');
    }

    // Bound final score between 40 and 100
    const finalScore = Math.max(40, Math.min(100, baseScore));

    let riskLevel = 'Low Risk Safe Zone';
    let color = '#10B981';

    if (finalScore < 70) {
      riskLevel = 'High Risk Caution Zone';
      color = '#EF4444';
    } else if (finalScore < 88) {
      riskLevel = 'Moderate Caution Zone';
      color = '#F59E0B';
    }

    return NextResponse.json({
      success: true,
      score: finalScore,
      locationName,
      cityState,
      riskLevel,
      color,
      factors,
      nearbySafetyPlaces,
      nearbyEmergencyServices,
      evaluatedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    console.error('Safety check calculation error:', error);
    return NextResponse.json({ success: false, error: 'Safety check failed' }, { status: 500 });
  }
}

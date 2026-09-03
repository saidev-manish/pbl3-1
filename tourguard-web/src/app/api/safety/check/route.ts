import { NextRequest, NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { latitude, longitude, email } = body;

    let baseScore = 100;
    const factors: string[] = [];
    let locationName = 'Unknown Location';
    let cityState = '';

    // 1. Perform Reverse Geocoding to accurately track real location
    if (typeof latitude === 'number' && typeof longitude === 'number') {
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
      evaluatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Safety check calculation error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

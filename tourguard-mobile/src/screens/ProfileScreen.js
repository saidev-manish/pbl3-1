import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../theme';
import { User, Phone, Shield, Save, LogOut, CheckCircle2, AlertCircle } from 'lucide-react-native';
import { supabase } from '../lib/supabase';

// Change IP if testing on physical android device / emulator
const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error('Missing EXPO_PUBLIC_API_URL');
}

export default function ProfileScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Profile Form Fields
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    address: '',
    sex: 'Male',
    aadhar_number: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    emergency_contact_email: '',
  });

  const fetchProfile = async (email) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/auth/user?email=${encodeURIComponent(email)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.user) {
          setFormData({
            name: data.user.name || '',
            dob: data.user.dob || '',
            address: data.user.address || '',
            sex: data.user.sex || 'Male',
            aadhar_number: data.user.aadhar_number || '',
            emergency_contact_name: data.user.emergency_contact_name || '',
            emergency_contact_phone: data.user.emergency_contact_phone || '',
            emergency_contact_email: data.user.emergency_contact_email || '',
          });
        }
      }
    } catch (err) {
      console.log('Mobile fetch profile error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.email) {
        setUserEmail(session.user.email);
        const meta = session.user.user_metadata || {};
        setFormData((prev) => ({
          ...prev,
          name: meta.name || prev.name || '',
          dob: meta.dob || prev.dob || '',
          address: meta.address || prev.address || '',
          sex: meta.sex || prev.sex || 'Male',
          aadhar_number: meta.aadhar_number || prev.aadhar_number || '',
          emergency_contact_name: meta.emergency_contact_name || prev.emergency_contact_name || '',
          emergency_contact_phone: meta.emergency_contact_phone || prev.emergency_contact_phone || '',
          emergency_contact_email: meta.emergency_contact_email || prev.emergency_contact_email || '',
        }));

        fetchProfile(session.user.email);
      } else {
        setLoading(false);
      }
    });
  }, []);

  const handleSaveProfile = async () => {
    setFeedback(null);
    setSaving(true);

    try {
      // 1. Save to Supabase User Metadata
      await supabase.auth.updateUser({
        data: {
          name: formData.name,
          dob: formData.dob,
          address: formData.address,
          sex: formData.sex,
          aadhar_number: formData.aadhar_number,
          emergency_contact_name: formData.emergency_contact_name,
          emergency_contact_phone: formData.emergency_contact_phone,
          emergency_contact_email: formData.emergency_contact_email,
        },
      });

      // 2. Save to SQLite Database via API
      try {
        await fetch(`${API_URL}/api/auth/user`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: userEmail,
            ...formData,
          }),
        });
      } catch (e) {
        console.log('API sync warning:', e.message);
      }

      setFeedback({ type: 'success', text: 'Personal Info & Emergency Contacts saved successfully!' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save profile' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading Profile Details...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.header}>User Profile & Identity</Text>

      {/* Header Avatar Card */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <User color={COLORS.surface} size={36} />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.name}>{formData.name || 'Tourist'}</Text>
          <Text style={styles.email}>{userEmail}</Text>
        </View>
      </View>

      {feedback && (
        <View style={[styles.feedbackBox, feedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError]}>
          <Text style={[styles.feedbackText, feedback.type === 'success' ? styles.feedbackSuccessText : styles.feedbackErrorText]}>
            {feedback.text}
          </Text>
        </View>
      )}

      {/* Personal Information Form Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        <View style={styles.card}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="John Doe"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date of Birth (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="1998-05-15"
              value={formData.dob}
              onChangeText={(text) => setFormData({ ...formData, dob: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Gender / Sex</Text>
            <View style={styles.genderRow}>
              {['Male', 'Female', 'Other'].map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.genderBtn, formData.sex === item && styles.genderBtnActive]}
                  onPress={() => setFormData({ ...formData, sex: item })}
                >
                  <Text style={[styles.genderBtnText, formData.sex === item && styles.genderBtnTextActive]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Aadhaar Number (12 Digits)</Text>
            <TextInput
              style={styles.input}
              placeholder="1234 5678 9012"
              keyboardType="number-pad"
              maxLength={14}
              value={formData.aadhar_number}
              onChangeText={(text) => setFormData({ ...formData, aadhar_number: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Residential Address</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Enter full address..."
              multiline
              numberOfLines={3}
              value={formData.address}
              onChangeText={(text) => setFormData({ ...formData, address: text })}
            />
          </View>
        </View>
      </View>

      {/* Emergency Contacts Form Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency Contacts</Text>
        <View style={styles.card}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Contact Person Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Parent / Spouse / Relative"
              value={formData.emergency_contact_name}
              onChangeText={(text) => setFormData({ ...formData, emergency_contact_name: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Emergency Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="+91 9876543210"
              keyboardType="phone-pad"
              value={formData.emergency_contact_phone}
              onChangeText={(text) => setFormData({ ...formData, emergency_contact_phone: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Emergency Email ID</Text>
            <TextInput
              style={styles.input}
              placeholder="emergency@contact.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={formData.emergency_contact_email}
              onChangeText={(text) => setFormData({ ...formData, emergency_contact_email: text })}
            />
          </View>
        </View>
      </View>

      {/* Save Button */}
      <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile} disabled={saving}>
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Save color="#fff" size={18} style={{ marginRight: 8 }} />
            <Text style={styles.saveBtnText}>Save Profile to Database</Text>
          </>
        )}
      </TouchableOpacity>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <LogOut color={COLORS.danger} size={18} style={{ marginRight: 8 }} />
        <Text style={styles.logoutBtnText}>Log Out</Text>
      </TouchableOpacity>

      <View style={{ height: SIZES.xxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SIZES.lg },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  loadingText: { marginTop: SIZES.md, color: COLORS.text, fontSize: 14, fontWeight: '600' },
  header: { fontSize: 22, fontWeight: 'bold', color: COLORS.primary, marginBottom: SIZES.lg, marginTop: SIZES.md },
  profileHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SIZES.lg },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', ...SHADOWS.medium },
  profileInfo: { marginLeft: SIZES.md, flex: 1 },
  name: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  email: { fontSize: 13, color: COLORS.success, fontWeight: '600', marginTop: 2 },
  feedbackBox: { padding: SIZES.md, borderRadius: 10, marginBottom: SIZES.lg },
  feedbackSuccess: { backgroundColor: '#d1fae5', borderWidth: 1, borderColor: '#6ee7b7' },
  feedbackError: { backgroundColor: '#fee2e2', borderWidth: 1, borderColor: '#fca5a5' },
  feedbackText: { fontSize: 13, fontWeight: '600' },
  feedbackSuccessText: { color: '#065f46' },
  feedbackErrorText: { color: '#991b1b' },
  section: { marginBottom: SIZES.lg },
  sectionTitle: { fontSize: 13, fontWeight: 'bold', color: COLORS.textLight, textTransform: 'uppercase', marginBottom: SIZES.sm, marginLeft: SIZES.xs },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: SIZES.md, ...SHADOWS.small },
  inputGroup: { marginBottom: SIZES.md },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textLight, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    fontSize: 14,
    color: COLORS.text,
  },
  genderRow: { flexDirection: 'row', gap: SIZES.sm },
  genderBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  genderBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  genderBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  genderBtnTextActive: { color: '#fff' },
  saveBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: SIZES.sm,
    marginBottom: SIZES.md,
    ...SHADOWS.medium,
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  logoutBtn: {
    borderWidth: 1,
    borderColor: COLORS.danger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  logoutBtnText: { color: COLORS.danger, fontSize: 14, fontWeight: 'bold' },
});

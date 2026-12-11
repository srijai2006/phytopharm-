import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { loadProfile, saveProfile, SessionUser, signOutUser, UserProfile } from '../lib/supabase';
import { COLORS, sharedStyles } from '../theme';

type Props = {
  user: SessionUser;
  onSignedOut: () => void;
};

export function ProfileScreen({ user, onSignedOut }: Props) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    username: user.username,
    email: user.email,
    contact: '',
    address: '',
    preferred_lang: 'en',
    email_alerts: true,
    sms_alerts: true,
  });

  useEffect(() => {
    let active = true;
    loadProfile(user)
      .then((p) => {
        if (active) setProfile(p);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const ok = await saveProfile(user, profile);
      Alert.alert(
        ok ? 'Profile Saved' : 'Saved Locally',
        ok
          ? 'Your PhytoPharm profile has synced across your devices.'
          : 'Updated offline cache; cloud sync will retry later.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    onSignedOut();
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Account Profile</Text>
      <Text style={styles.subheading}>{`Signed in as ${user.email} (${user.provider})`}</Text>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 24 }} />
      ) : (
        <View>
          <View style={sharedStyles.card}>
            <Text style={sharedStyles.label}>Username</Text>
            <TextInput
              style={sharedStyles.input}
              value={profile.username}
              onChangeText={(v) => setProfile({ ...profile, username: v })}
            />

            <Text style={sharedStyles.label}>Contact Phone</Text>
            <TextInput
              style={sharedStyles.input}
              value={profile.contact}
              onChangeText={(v) => setProfile({ ...profile, contact: v })}
              placeholder="+91 9876543210"
              keyboardType="phone-pad"
            />

            <Text style={sharedStyles.label}>Address</Text>
            <TextInput
              style={sharedStyles.input}
              value={profile.address}
              onChangeText={(v) => setProfile({ ...profile, address: v })}
              placeholder="City, State"
            />

            <Text style={sharedStyles.label}>Preferred Language</Text>
            <View style={styles.langRow}>
              {[
                ['en', 'English'],
                ['ta', 'தமிழ் (Tamil)'],
              ].map(([code, label]) => (
                <TouchableOpacity
                  key={code}
                  style={[styles.langBtn, profile.preferred_lang === code && styles.langBtnActive]}
                  onPress={() => setProfile({ ...profile, preferred_lang: code })}
                >
                  <Text
                    style={[
                      styles.langText,
                      profile.preferred_lang === code && styles.langTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Email Alerts</Text>
              <Switch
                value={profile.email_alerts}
                onValueChange={(v) => setProfile({ ...profile, email_alerts: v })}
                trackColor={{ true: COLORS.primary }}
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>SMS Alerts</Text>
              <Switch
                value={profile.sms_alerts}
                onValueChange={(v) => setProfile({ ...profile, sms_alerts: v })}
                trackColor={{ true: COLORS.primary }}
              />
            </View>

            <TouchableOpacity style={sharedStyles.primaryBtn} onPress={handleSave} disabled={saving}>
              <Ionicons name="save" size={18} color="#FFFFFF" />
              <Text style={sharedStyles.primaryBtnText}>
                {saving ? 'Saving...' : 'Save Profile'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color={COLORS.danger} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 32 },
  heading: { fontSize: 26, fontWeight: '900', color: COLORS.text },
  subheading: { fontSize: 13, color: COLORS.muted, marginTop: 4, marginBottom: 16 },
  langRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  langBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#F1F5F9', alignItems: 'center' },
  langBtnActive: { backgroundColor: COLORS.primaryDark },
  langText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  langTextActive: { color: '#FFFFFF' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: '#F1F5F9',
  },
  switchLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: { color: COLORS.danger, fontSize: 15, fontWeight: '800' },
});

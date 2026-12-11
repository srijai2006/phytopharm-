import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SessionUser } from '../lib/supabase';
import { ThemeColors } from '../theme';

export type AppRoute =
  | 'home'
  | 'converter'
  | 'scanner'
  | 'interactions'
  | 'disease'
  | 'database'
  | 'assistant'
  | 'comparison'
  | 'prescriptions'
  | 'consult'
  | 'specialists'
  | 'research'
  | 'profile';

type Props = {
  user: SessionUser;
  colors: ThemeColors;
  onNavigate: (route: AppRoute) => void;
};

const MODULES: {
  route: AppRoute;
  title: string;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
}[] = [
  { route: 'converter', title: 'Allopathy Converter', desc: 'Find Siddha alternatives for modern drugs.', icon: 'swap-horizontal', accent: '#059669' },
  { route: 'scanner', title: 'Prescription Scanner', desc: 'Camera & photo scan with Supabase history.', icon: 'camera', accent: '#E11D48' },
  { route: 'interactions', title: 'Interaction Checker', desc: 'Safety analysis for drug-herb protocols.', icon: 'shield-checkmark', accent: '#D97706' },
  { route: 'disease', title: 'Disease Recommender', desc: 'Botanical mapping & Pathyam schedules.', icon: 'medkit', accent: '#0D9488' },
  { route: 'database', title: 'Phyto Database', desc: 'Medicinal plants, compounds & diet charts.', icon: 'flask', accent: '#4F46E5' },
  { route: 'assistant', title: 'AI Herbal Assistant', desc: 'Interactive Siddha botanical intelligence.', icon: 'chatbubbles', accent: '#0284C7' },
  { route: 'comparison', title: 'Medicine Comparison', desc: 'Modern vs Siddha index & Pathyam care.', icon: 'analytics', accent: '#7C3AED' },
  { route: 'prescriptions', title: 'Saved Prescriptions', desc: 'Manage, export & sync Rx records.', icon: 'document-text', accent: '#059669' },
  { route: 'consult', title: 'Doctor Consultation', desc: 'Book Appointment, Chat or Video visits.', icon: 'calendar', accent: '#EA580C' },
  { route: 'specialists', title: 'Siddha Specialists', desc: 'Verified BSMS practitioners directory.', icon: 'people', accent: '#0F766E' },
  { route: 'research', title: 'Research Archive', desc: 'Phytochemical targets & herbal pathways.', icon: 'library', accent: '#334155' },
  { route: 'profile', title: 'Account Profile', desc: 'Language (EN/TA), Dark Mode & SMS alerts.', icon: 'person', accent: '#2563EB' },
];

export function DashboardHomeScreen({ user, colors, onNavigate }: Props) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={[styles.hello, { color: colors.text }]}>
          Hello, <Text style={{ color: colors.primary }}>{user.username}</Text>
        </Text>
        <Text style={[styles.sub, { color: colors.muted }]}>
          Welcome back to the PhytoPharm Intelligence Portal.
        </Text>

        <View
          style={[
            styles.sessionCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.iconCircle, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="pulse" size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.tinyLabel, { color: colors.muted }]}>CURRENT SESSION</Text>
            <Text style={[styles.sessionTitle, { color: colors.text }]}>
              Live Analysis Active • {user.provider === 'supabase' ? 'Cloud Synced' : 'Local Mode'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.grid}>
        {MODULES.map((m) => (
          <TouchableOpacity
            key={m.route}
            activeOpacity={0.85}
            onPress={() => onNavigate(m.route)}
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={[styles.modIcon, { backgroundColor: `${m.accent}18` }]}>
              <Ionicons name={m.icon} size={22} color={m.accent} />
            </View>
            <Text style={[styles.modTitle, { color: colors.text }]}>{m.title}</Text>
            <Text style={[styles.modDesc, { color: colors.muted }]} numberOfLines={2}>
              {m.desc}
            </Text>
            <View style={styles.openRow}>
              <Text style={[styles.openText, { color: colors.primary }]}>Open</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.primary} />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  hero: { marginBottom: 18 },
  hello: { fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  sub: { fontSize: 13, fontWeight: '600', marginTop: 4, marginBottom: 14 },
  sessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  iconCircle: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tinyLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  sessionTitle: { fontSize: 14, fontWeight: '800', marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  card: {
    width: '48.5%',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    marginBottom: 4,
    justifyContent: 'space-between',
  },
  modIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  modTitle: { fontSize: 15, fontWeight: '800', marginBottom: 4 },
  modDesc: { fontSize: 12, lineHeight: 16, marginBottom: 10 },
  openRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  openText: { fontSize: 12, fontWeight: '800' },
});

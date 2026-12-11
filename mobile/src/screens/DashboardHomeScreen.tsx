import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppRoute } from '../components/DrawerMenu';
import { SessionUser } from '../lib/supabase';
import { ThemeColors } from '../theme';

type Props = {
  user: SessionUser;
  colors: ThemeColors;
  onNavigate: (route: AppRoute) => void;
};

const CORE_MODULES: {
  route: AppRoute;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  tint: string;
  bgTint: string;
}[] = [
  {
    route: 'profile',
    title: 'User Profile',
    description: 'Manage clinical data and Siddha history.',
    icon: 'person-outline',
    tint: '#2563EB',
    bgTint: '#EFF6FF',
  },
  {
    route: 'converter',
    title: 'Allopathy Converter',
    description: 'Find natural alternatives for modern drugs.',
    icon: 'medkit-outline',
    tint: '#059669',
    bgTint: '#ECFDF5',
  },
  {
    route: 'scanner',
    title: 'Prescription Scanner',
    description: 'AI-powered botanical extraction from reports.',
    icon: 'scan-outline',
    tint: '#E11D48',
    bgTint: '#FFF1F2',
  },
  {
    route: 'interactions',
    title: 'Interaction Checker',
    description: 'Safety analysis for drug-herb protocols.',
    icon: 'shield-checkmark-outline',
    tint: '#D97706',
    bgTint: '#FFFBEB',
  },
  {
    route: 'disease',
    title: 'Disease Recommender',
    description: 'Botanical mapping for health conditions.',
    icon: 'pulse-outline',
    tint: '#059669',
    bgTint: '#ECFDF5',
  },
  {
    route: 'database',
    title: 'Phyto Database',
    description: 'Comprehensive medicinal plant archives.',
    icon: 'server-outline',
    tint: '#4F46E5',
    bgTint: '#EEF2FF',
  },
];

const MORE_LINKS: { route: AppRoute; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { route: 'assistant', label: 'AI Assistant', icon: 'chatbubbles-outline' },
  { route: 'consult', label: 'Doctor Consultation', icon: 'calendar-outline' },
  { route: 'comparison', label: 'Medicine Comparison', icon: 'scale-outline' },
  { route: 'prescriptions', label: 'Saved Prescriptions', icon: 'archive-outline' },
  { route: 'specialists', label: 'Siddha Specialist', icon: 'people-outline' },
];

export function DashboardHomeScreen({ user, colors, onNavigate }: Props) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      {/* Desktop Welcome Banner */}
      <View style={[styles.welcomeWrap, { borderColor: colors.border }]}>
        <Text style={[styles.hello, { color: colors.text }]}>
          Hello, <Text style={{ color: colors.primary }}>{user.username}</Text>
        </Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Welcome back to the{' '}
          <Text style={{ color: colors.text, fontWeight: '900', textDecorationLine: 'underline' }}>
            PhytoPharm Intelligence Portal.
          </Text>
        </Text>

        <View style={[styles.sessionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.sessionIcon, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="time-outline" size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sessionLabel, { color: colors.muted }]}>CURRENT SESSION</Text>
            <Text style={[styles.sessionStatus, { color: colors.text }]}>Live Analysis Active</Text>
          </View>
        </View>
      </View>

      {/* Desktop 6-Module Grid */}
      <View style={styles.grid}>
        {CORE_MODULES.map((mod) => (
          <TouchableOpacity
            key={mod.route}
            activeOpacity={0.85}
            onPress={() => onNavigate(mod.route)}
            style={[styles.moduleCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View>
              <View style={[styles.modIconBox, { backgroundColor: mod.bgTint }]}>
                <Ionicons name={mod.icon} size={24} color={mod.tint} />
              </View>
              <Text style={[styles.modTitle, { color: colors.text }]}>{mod.title}</Text>
              <Text style={[styles.modDesc, { color: colors.muted }]}>{mod.description}</Text>
            </View>
            <View style={styles.openRow}>
              <Text style={[styles.openText, { color: colors.primary }]}>OPEN MODULE</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.primary} />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Desktop Bottom Insights Section */}
      <View style={[styles.researchCard, { backgroundColor: colors.darkSurface }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.researchTitle}>Research Archive</Text>
          <Text style={styles.researchDesc}>Global botanical intelligence and clinical datasets.</Text>
          <TouchableOpacity style={styles.researchBtn} onPress={() => onNavigate('research')}>
            <Text style={styles.researchBtnText}>Explore Insights</Text>
          </TouchableOpacity>
        </View>
        <Ionicons name="trending-up" size={56} color="rgba(30,125,90,0.35)" />
      </View>

      <View style={[styles.vaultCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.vaultIcon}>
          <Ionicons name="shield-checkmark" size={28} color="#F59E0B" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.vaultTitle, { color: colors.text }]}>Clinical Safety Vault</Text>
          <Text style={[styles.vaultDesc, { color: colors.muted }]}>
            IMPPAT and DrugBank protocols are protecting your herbal medicine interactions.
          </Text>
        </View>
      </View>

      {/* Quick Access to Full Sidebar Tools */}
      <Text style={[styles.moreLabel, { color: colors.muted }]}>ALL PORTAL MODULES</Text>
      <View style={styles.moreRow}>
        {MORE_LINKS.map((lnk) => (
          <TouchableOpacity
            key={lnk.route}
            style={[styles.moreChip, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => onNavigate(lnk.route)}
          >
            <Ionicons name={lnk.icon} size={15} color={colors.primary} />
            <Text style={[styles.moreText, { color: colors.text }]}>{lnk.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  welcomeWrap: { paddingBottom: 18, borderBottomWidth: 1, marginBottom: 18 },
  hello: { fontSize: 30, fontWeight: '900', letterSpacing: -0.6 },
  subtitle: { fontSize: 15, fontWeight: '700', marginTop: 6, marginBottom: 16 },
  sessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
  },
  sessionIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  sessionLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 0.9 },
  sessionStatus: { fontSize: 16, fontWeight: '900', marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 16 },
  moduleCard: {
    width: '48%',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    justifyContent: 'space-between',
    minHeight: 168,
  },
  modIconBox: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  modTitle: { fontSize: 16, fontWeight: '900', marginBottom: 4 },
  modDesc: { fontSize: 12, fontWeight: '600', lineHeight: 16, marginBottom: 12 },
  openRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  openText: { fontSize: 11, fontWeight: '900', letterSpacing: 0.7 },
  researchCard: {
    borderRadius: 26,
    padding: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  researchTitle: { fontSize: 22, fontWeight: '900', color: '#FFFFFF', marginBottom: 4 },
  researchDesc: { fontSize: 13, fontWeight: '600', color: '#94A3B8', marginBottom: 14 },
  researchBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 14,
  },
  researchBtnText: { fontSize: 13, fontWeight: '900', color: '#0F172A' },
  vaultCard: {
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  vaultIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: '#FFFBEB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vaultTitle: { fontSize: 18, fontWeight: '900', marginBottom: 4 },
  vaultDesc: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  moreLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 1.2, marginBottom: 10 },
  moreRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  moreText: { fontSize: 12, fontWeight: '700' },
});

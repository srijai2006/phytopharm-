import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeColors } from '../theme';

export type AppRoute =
  | 'home'
  | 'profile'
  | 'converter'
  | 'scanner'
  | 'consult'
  | 'database'
  | 'assistant'
  | 'disease'
  | 'interactions'
  | 'comparison'
  | 'prescriptions'
  | 'specialists'
  | 'research';

export const DESKTOP_NAVIGATION: {
  route: AppRoute;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { route: 'home', title: 'Dashboard', icon: 'grid-outline' },
  { route: 'profile', title: 'User Profile', icon: 'person-outline' },
  { route: 'converter', title: 'Allopathy Converter', icon: 'search-outline' },
  { route: 'scanner', title: 'Prescription Scanner', icon: 'scan-outline' },
  { route: 'consult', title: 'Doctor Consultation', icon: 'medkit-outline' },
  { route: 'database', title: 'Phyto Database', icon: 'leaf-outline' },
  { route: 'assistant', title: 'AI Assistant', icon: 'chatbubbles-outline' },
  { route: 'disease', title: 'Disease Recommender', icon: 'pulse-outline' },
  { route: 'interactions', title: 'Interaction Checker', icon: 'shield-checkmark-outline' },
  { route: 'comparison', title: 'Medicine Comparison', icon: 'scale-outline' },
  { route: 'prescriptions', title: 'Saved Prescriptions', icon: 'archive-outline' },
  { route: 'specialists', title: 'Siddha Specialist', icon: 'people-outline' },
  { route: 'research', title: 'Research Insights', icon: 'flask-outline' },
];

type Props = {
  visible: boolean;
  activeRoute: AppRoute;
  colors: ThemeColors;
  onSelect: (route: AppRoute) => void;
  onClose: () => void;
  onLogout: () => void;
};

export function DrawerMenu({ visible, activeRoute, colors, onSelect, onClose, onLogout }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.panel, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.header, { borderColor: colors.border }]}>
            <View style={styles.brandRow}>
              <View style={[styles.leafBadge, { backgroundColor: colors.safeSoft, borderColor: colors.border }]}>
                <Ionicons name="leaf" size={20} color={colors.primary} />
              </View>
              <View>
                <Text style={[styles.brandName, { color: colors.text }]}>Siddha Botanical</Text>
                <Text style={[styles.brandTag, { color: colors.primary }]}>INTELLIGENCE</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={colors.muted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.list} contentContainerStyle={{ padding: 12 }}>
            <Text style={[styles.menuHeading, { color: colors.muted }]}>MENU</Text>
            {DESKTOP_NAVIGATION.map((item) => {
              const active = activeRoute === item.route;
              return (
                <TouchableOpacity
                  key={item.route}
                  style={[
                    styles.navItem,
                    active && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => {
                    onSelect(item.route);
                    onClose();
                  }}
                >
                  <Ionicons
                    name={item.icon}
                    size={18}
                    color={active ? '#FFFFFF' : colors.muted}
                  />
                  <Text
                    style={[
                      styles.navText,
                      { color: active ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    {item.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={[styles.footer, { borderColor: colors.border }]}>
            <TouchableOpacity
              style={styles.logoutBtn}
              onPress={() => {
                onClose();
                onLogout();
              }}
            >
              <Ionicons name="log-out-outline" size={18} color={colors.danger} />
              <Text style={[styles.logoutText, { color: colors.danger }]}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.42)' },
  backdrop: { flex: 1 },
  panel: { width: 280, maxWidth: '82%', height: '100%', borderRightWidth: 1 },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  leafBadge: { width: 38, height: 38, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: 14, fontWeight: '800' },
  brandTag: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  closeBtn: { padding: 6 },
  list: { flex: 1 },
  menuHeading: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginLeft: 10, marginBottom: 8 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    marginBottom: 4,
  },
  navText: { fontSize: 14, fontWeight: '700' },
  footer: { padding: 12, borderTopWidth: 1 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10 },
  logoutText: { fontSize: 14, fontWeight: '700' },
});

import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { restoreSession, SessionUser } from './src/lib/supabase';
import { AuthScreen } from './src/screens/AuthScreen';
import { BridgeToolsScreen } from './src/screens/BridgeToolsScreen';
import { HerbsExplorerScreen } from './src/screens/HerbsExplorerScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { RecordsScreen } from './src/screens/RecordsScreen';
import { COLORS } from './src/theme';

type TabKey = 'bridge' | 'herbs' | 'records' | 'profile';

const TABS: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'bridge', label: 'Bridge', icon: 'swap-horizontal' },
  { key: 'herbs', label: 'Herbs & AI', icon: 'leaf' },
  { key: 'records', label: 'Records', icon: 'document-text' },
  { key: 'profile', label: 'Profile', icon: 'person' },
];

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [tab, setTab] = useState<TabKey>('bridge');

  useEffect(() => {
    restoreSession()
      .then((session) => setUser(session))
      .finally(() => setBooting(false));
  }, []);

  if (booting) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.center}>
          <StatusBar style="dark" />
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.bootText}>Loading PhytoPharm Bridge...</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.shell} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        {!user ? (
          <AuthScreen onAuthenticated={(u) => setUser(u)} />
        ) : (
          <View style={styles.main}>
            <View style={styles.topBar}>
              <View style={styles.brandRow}>
                <Ionicons name="leaf" size={20} color={COLORS.primary} />
                <Text style={styles.brandTitle}>PhytoPharm</Text>
              </View>
              <Text style={styles.userBadge}>{user.username}</Text>
            </View>

            <View style={styles.content}>
              {tab === 'bridge' && <BridgeToolsScreen />}
              {tab === 'herbs' && <HerbsExplorerScreen />}
              {tab === 'records' && <RecordsScreen user={user} />}
              {tab === 'profile' && <ProfileScreen user={user} onSignedOut={() => setUser(null)} />}
            </View>

            <View style={styles.tabBar}>
              {TABS.map((item) => {
                const active = tab === item.key;
                return (
                  <TouchableOpacity
                    key={item.key}
                    style={styles.tabItem}
                    onPress={() => setTab(item.key)}
                  >
                    <Ionicons
                      name={item.icon}
                      size={20}
                      color={active ? COLORS.primary : COLORS.muted}
                    />
                    <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bg },
  bootText: { marginTop: 12, color: COLORS.muted, fontWeight: '700' },
  main: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandTitle: { fontSize: 17, fontWeight: '900', color: COLORS.text },
  userBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 8,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabLabel: { fontSize: 11, fontWeight: '700', color: COLORS.muted },
  tabLabelActive: { color: COLORS.primary },
});

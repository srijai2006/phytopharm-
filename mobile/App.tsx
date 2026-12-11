import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { loadProfile, restoreSession, SessionUser } from './src/lib/supabase';
import { AuthScreen } from './src/screens/AuthScreen';
import { BridgeTab, BridgeToolsScreen } from './src/screens/BridgeToolsScreen';
import { AppRoute, DashboardHomeScreen } from './src/screens/DashboardHomeScreen';
import { HerbsExplorerScreen, HerbsTab } from './src/screens/HerbsExplorerScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { CareTab, RecordsScreen } from './src/screens/RecordsScreen';
import { ScannerScreen } from './src/screens/ScannerScreen';
import { getThemeColors } from './src/theme';

type BottomTab = 'home' | 'bridge' | 'scanner' | 'herbs' | 'care';

const BOTTOM_TABS: { key: BottomTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'home', label: 'Home', icon: 'grid' },
  { key: 'bridge', label: 'Bridge', icon: 'swap-horizontal' },
  { key: 'scanner', label: 'Scan', icon: 'camera' },
  { key: 'herbs', label: 'Herbs & AI', icon: 'leaf' },
  { key: 'care', label: 'Care', icon: 'medkit' },
];

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [route, setRoute] = useState<AppRoute>('home');

  const colors = getThemeColors(darkMode);

  useEffect(() => {
    restoreSession()
      .then(async (session) => {
        setUser(session);
        if (session) {
          const p = await loadProfile(session);
          setDarkMode(Boolean(p.dark_mode));
        }
      })
      .finally(() => setBooting(false));
  }, []);

  if (booting) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={[styles.center, { backgroundColor: colors.bg }]}>
          <StatusBar style={darkMode ? 'light' : 'dark'} />
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.bootText, { color: colors.muted }]}>Loading PhytoPharm Bridge...</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const activeBottomTab: BottomTab | null =
    route === 'home'
      ? 'home'
      : route === 'converter' || route === 'interactions' || route === 'disease' || route === 'comparison'
      ? 'bridge'
      : route === 'scanner'
      ? 'scanner'
      : route === 'database' || route === 'assistant' || route === 'research'
      ? 'herbs'
      : route === 'prescriptions' || route === 'consult' || route === 'specialists'
      ? 'care'
      : null;

  const bridgeSubTab: BridgeTab =
    route === 'interactions'
      ? 'interactions'
      : route === 'disease'
      ? 'disease'
      : route === 'comparison'
      ? 'comparison'
      : 'converter';

  const herbsSubTab: HerbsTab =
    route === 'assistant' ? 'assistant' : route === 'research' ? 'research' : 'herbs';

  const careSubTab: CareTab =
    route === 'consult' ? 'consults' : route === 'specialists' ? 'specialists' : 'rx';

  const handleBottomTab = (key: BottomTab) => {
    if (key === 'home') setRoute('home');
    else if (key === 'bridge') setRoute('converter');
    else if (key === 'scanner') setRoute('scanner');
    else if (key === 'herbs') setRoute('database');
    else if (key === 'care') setRoute('prescriptions');
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.shell, { backgroundColor: colors.bg }]} edges={['top', 'bottom']}>
        <StatusBar style={darkMode ? 'light' : 'dark'} />
        {!user ? (
          <AuthScreen
            onAuthenticated={async (u) => {
              setUser(u);
              setRoute('home');
              const p = await loadProfile(u);
              setDarkMode(Boolean(p.dark_mode));
            }}
          />
        ) : (
          <View style={styles.main}>
            <View style={[styles.topBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TouchableOpacity style={styles.brandRow} onPress={() => setRoute('home')}>
                <Ionicons name="leaf" size={20} color={colors.primary} />
                <Text style={[styles.brandTitle, { color: colors.text }]}>PhytoPharm</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setRoute('profile')}
                style={[styles.userPill, { backgroundColor: colors.primarySoft }]}
              >
                <Ionicons name="person-circle" size={16} color={colors.primaryDark} />
                <Text style={[styles.userBadge, { color: colors.primaryDark }]}>{user.username}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              {route === 'home' && (
                <DashboardHomeScreen user={user} colors={colors} onNavigate={setRoute} />
              )}
              {activeBottomTab === 'bridge' && (
                <BridgeToolsScreen colors={colors} initialTab={bridgeSubTab} />
              )}
              {route === 'scanner' && <ScannerScreen user={user} colors={colors} />}
              {activeBottomTab === 'herbs' && (
                <HerbsExplorerScreen colors={colors} initialTab={herbsSubTab} />
              )}
              {activeBottomTab === 'care' && (
                <RecordsScreen user={user} colors={colors} initialTab={careSubTab} />
              )}
              {route === 'profile' && (
                <ProfileScreen
                  user={user}
                  colors={colors}
                  onDarkModeChange={setDarkMode}
                  onSignedOut={() => {
                    setDarkMode(false);
                    setUser(null);
                  }}
                />
              )}
            </View>

            <View style={[styles.tabBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {BOTTOM_TABS.map((item) => {
                const active = activeBottomTab === item.key;
                return (
                  <TouchableOpacity
                    key={item.key}
                    style={styles.tabItem}
                    onPress={() => handleBottomTab(item.key)}
                  >
                    <Ionicons
                      name={item.icon}
                      size={20}
                      color={active ? colors.primary : colors.muted}
                    />
                    <Text
                      style={[
                        styles.tabLabel,
                        { color: active ? colors.primary : colors.muted },
                      ]}
                    >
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
  shell: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  bootText: { marginTop: 12, fontWeight: '700' },
  main: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandTitle: { fontSize: 17, fontWeight: '900' },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  userBadge: { fontSize: 12, fontWeight: '800' },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabLabel: { fontSize: 11, fontWeight: '700' },
});

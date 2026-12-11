import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppRoute, DESKTOP_NAVIGATION, DrawerMenu } from './src/components/DrawerMenu';
import { loadProfile, restoreSession, SessionUser, signOutUser } from './src/lib/supabase';
import { AuthScreen } from './src/screens/AuthScreen';
import { BridgeTab, BridgeToolsScreen } from './src/screens/BridgeToolsScreen';
import { DashboardHomeScreen } from './src/screens/DashboardHomeScreen';
import { HerbsExplorerScreen, HerbsTab } from './src/screens/HerbsExplorerScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { CareTab, RecordsScreen } from './src/screens/RecordsScreen';
import { ScannerScreen } from './src/screens/ScannerScreen';
import { getThemeColors } from './src/theme';

const MOBILE_QUICK_TABS: { route: AppRoute; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { route: 'home', label: 'Home', icon: 'grid-outline' },
  { route: 'converter', label: 'Convert', icon: 'search-outline' },
  { route: 'scanner', label: 'Scan', icon: 'scan-outline' },
  { route: 'database', label: 'Herbs', icon: 'leaf-outline' },
  { route: 'profile', label: 'Profile', icon: 'person-outline' },
];

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [route, setRoute] = useState<AppRoute>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);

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

  const activeTitle = DESKTOP_NAVIGATION.find((n) => n.route === route)?.title || 'Dashboard';
  const avatarInitial = (user?.username?.[0] || 'U').toUpperCase();

  const isBridgeRoute =
    route === 'converter' || route === 'interactions' || route === 'disease' || route === 'comparison';
  const bridgeTab: BridgeTab =
    route === 'interactions'
      ? 'interactions'
      : route === 'disease'
      ? 'disease'
      : route === 'comparison'
      ? 'comparison'
      : 'converter';

  const isHerbsRoute = route === 'database' || route === 'assistant' || route === 'research';
  const herbsTab: HerbsTab =
    route === 'assistant' ? 'assistant' : route === 'research' ? 'research' : 'herbs';

  const isCareRoute = route === 'prescriptions' || route === 'consult' || route === 'specialists';
  const careTab: CareTab =
    route === 'consult' ? 'consults' : route === 'specialists' ? 'specialists' : 'rx';

  const handleLogout = async () => {
    await signOutUser();
    setDarkMode(false);
    setUser(null);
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
            {/* Desktop Header Bar */}
            <View style={[styles.topBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.leftHeader}>
                <TouchableOpacity
                  style={[styles.menuBtn, { backgroundColor: colors.inputBg }]}
                  onPress={() => setDrawerOpen(true)}
                >
                  <Ionicons name="menu" size={20} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
                  {activeTitle}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => setRoute('profile')}
                style={[styles.accountPill, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
              >
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.accountLabel, { color: colors.text }]}>MY ACCOUNT</Text>
                  <Text style={[styles.editLabel, { color: colors.primary }]}>EDIT PROFILE</Text>
                </View>
                <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
                  <Text style={styles.avatarText}>{avatarInitial}</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              {route === 'home' && (
                <DashboardHomeScreen user={user} colors={colors} onNavigate={setRoute} />
              )}
              {isBridgeRoute && <BridgeToolsScreen colors={colors} activeTab={bridgeTab} />}
              {route === 'scanner' && <ScannerScreen user={user} colors={colors} />}
              {isHerbsRoute && <HerbsExplorerScreen colors={colors} activeTab={herbsTab} />}
              {isCareRoute && (
                <RecordsScreen
                  user={user}
                  colors={colors}
                  activeTab={careTab}
                  onNavigate={setRoute}
                />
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

            {/* Desktop mobileQuickTabs Bottom Bar */}
            <View style={[styles.tabBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {MOBILE_QUICK_TABS.map((item) => {
                const active = route === item.route;
                return (
                  <TouchableOpacity
                    key={item.route}
                    style={styles.tabItem}
                    onPress={() => setRoute(item.route)}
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

            <DrawerMenu
              visible={drawerOpen}
              activeRoute={route}
              colors={colors}
              onSelect={setRoute}
              onClose={() => setDrawerOpen(false)}
              onLogout={() => void handleLogout()}
            />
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
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  leftHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, marginRight: 8 },
  menuBtn: { padding: 8, borderRadius: 12 },
  headerTitle: { fontSize: 17, fontWeight: '800', flex: 1 },
  accountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 10,
    paddingRight: 5,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
  },
  accountLabel: { fontSize: 10, fontWeight: '900' },
  editLabel: { fontSize: 9, fontWeight: '800' },
  avatarCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabLabel: { fontSize: 11, fontWeight: '700' },
});

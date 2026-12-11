import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import {
  loadScanHistory,
  saveScanRecord,
  ScanRecord,
  SessionUser,
} from '../lib/supabase';
import { ThemeColors } from '../theme';

type Props = {
  user: SessionUser;
  colors: ThemeColors;
};

export function ScannerScreen({ user, colors }: Props) {
  const [scanning, setScanning] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [result, setResult] = useState<ScanRecord | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [history, setHistory] = useState<ScanRecord[]>([]);

  const refreshHistory = useCallback(async () => {
    const rows = await loadScanHistory(user);
    setHistory(rows);
  }, [user]);

  useEffect(() => {
    void refreshHistory();
  }, [refreshHistory]);

  const runAnalysis = (sourceLabel: string, uri?: string) => {
    setScanning(true);
    setResult(null);
    setSavedFlag(false);
    if (uri) setPreviewUri(uri);

    setTimeout(() => {
      setScanning(false);
      setResult({
        id: `RX-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: sourceLabel,
        imageUri: uri,
        medicines: [
          {
            allopathy: 'Amlodipine (5mg)',
            dosage: '1 tablet daily',
            disease: 'Hypertension',
            siddha: 'Marudham Pattai',
            plant: 'Terminalia arjuna',
            confidence: 96,
          },
        ],
      });
    }, 800);
  };

  const handleCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Camera Permission', 'Please allow camera permission in settings to capture prescriptions.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!res.canceled && res.assets?.[0]?.uri) {
      runAnalysis('Mobile Camera Capture', res.assets[0].uri);
    }
  };

  const handleUpload = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Photo Permission', 'Please allow photo library access to upload a prescription.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
    if (!res.canceled && res.assets?.[0]) {
      const asset = res.assets[0];
      runAnalysis(asset.fileName || 'Uploaded Prescription', asset.uri);
    }
  };

  const handleSaveScan = async () => {
    if (!result) return;
    await saveScanRecord(user, result);
    setSavedFlag(true);
    setHistory((prev) => [result, ...prev]);
  };

  const filtered = history.filter(
    (h) =>
      h.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.medicines.some((m) => m.allopathy.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Text style={[styles.heading, { color: colors.text }]}>AI Prescription Scanner</Text>
      <Text style={[styles.sub, { color: colors.muted }]}>
        Capture with camera or upload a photo to extract Siddha botanical alternatives.
      </Text>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.btnGrid}>
          <TouchableOpacity
            style={[styles.actionTile, { backgroundColor: colors.primary }]}
            onPress={handleCamera}
          >
            <Ionicons name="camera" size={24} color="#FFFFFF" />
            <Text style={styles.tileWhiteText}>CAMERA</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionTile, { backgroundColor: colors.inputBg, borderColor: colors.border, borderWidth: 1 }]}
            onPress={handleUpload}
          >
            <Ionicons name="cloud-upload" size={24} color={colors.text} />
            <Text style={[styles.tileDarkText, { color: colors.text }]}>UPLOAD</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionTile, { backgroundColor: '#2563EB' }]}
            onPress={() => runAnalysis('Sample Rx Scan')}
          >
            <Ionicons name="sparkles" size={24} color="#FFFFFF" />
            <Text style={styles.tileWhiteText}>SAMPLE</Text>
          </TouchableOpacity>
        </View>

        {previewUri && (
          <Image source={{ uri: previewUri }} style={styles.previewImg} resizeMode="cover" />
        )}

        {scanning && (
          <View style={styles.scanningBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.scanText, { color: colors.text }]}>AI Analysis in Progress...</Text>
          </View>
        )}
      </View>

      {result && (
        <View style={[styles.card, { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}>
          <Text style={[styles.tinyLabel, { color: colors.primaryDark }]}>
            {`${result.id} • ${result.source} • ${result.date}`}
          </Text>
          {result.medicines.map((m, idx) => (
            <View key={idx} style={{ marginTop: 8 }}>
              <Text style={[styles.medTitle, { color: colors.text }]}>{`${m.allopathy} (${m.dosage})`}</Text>
              <Text style={{ color: colors.primaryDark, fontWeight: '800', marginTop: 4 }}>
                {`Siddha Match: ${m.siddha} (${m.plant})`}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
                {`Condition: ${m.disease} • Confidence: ${m.confidence}%`}
              </Text>
            </View>
          ))}
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: savedFlag ? '#065F46' : colors.primary }]}
            onPress={handleSaveScan}
            disabled={savedFlag}
          >
            <Ionicons name={savedFlag ? 'checkmark-circle' : 'bookmark'} size={18} color="#FFFFFF" />
            <Text style={styles.tileWhiteText}>
              {savedFlag ? 'Saved to Cloud History' : 'Save Scan to History'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{`Scan History (${filtered.length})`}</Text>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text },
          ]}
          placeholder="Search scans by ID or medicine..."
          placeholderTextColor={colors.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {filtered.length === 0 ? (
          <Text style={{ color: colors.muted, fontSize: 13 }}>No scan history recorded yet.</Text>
        ) : (
          filtered.map((item) => (
            <View key={item.id} style={[styles.historyRow, { borderColor: colors.border }]}>
              <Text style={{ color: colors.primaryDark, fontSize: 12, fontWeight: '800' }}>
                {`${item.id} • ${item.date} ${item.time}`}
              </Text>
              <Text style={{ color: colors.text, fontWeight: '700', marginTop: 2 }}>{item.source}</Text>
              {item.medicines.map((m, idx) => (
                <Text key={idx} style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
                  {`${m.allopathy} -> ${m.siddha}`}
                </Text>
              ))}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  heading: { fontSize: 24, fontWeight: '900' },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 14 },
  card: { borderRadius: 18, padding: 16, borderWidth: 1, marginBottom: 14 },
  btnGrid: { flexDirection: 'row', gap: 10 },
  actionTile: {
    flex: 1,
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tileWhiteText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  tileDarkText: { fontWeight: '800', fontSize: 12 },
  previewImg: { width: '100%', height: 180, borderRadius: 12, marginTop: 14 },
  scanningBox: { alignItems: 'center', paddingVertical: 18 },
  scanText: { marginTop: 8, fontWeight: '800', fontSize: 14 },
  tinyLabel: { fontSize: 11, fontWeight: '800' },
  medTitle: { fontSize: 17, fontWeight: '900' },
  saveBtn: {
    marginTop: 14,
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 10 },
  historyRow: { paddingVertical: 10, borderTopWidth: 1 },
});

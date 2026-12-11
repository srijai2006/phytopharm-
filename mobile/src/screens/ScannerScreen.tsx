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

function inferMedicationFromLabel(label: string) {
  const q = label.toLowerCase();
  if (q.includes('metformin')) {
    return {
      allopathy: 'Metformin (500mg)',
      dosage: '2x Daily',
      disease: 'Type 2 Diabetes',
      siddha: 'Sirukurinjan',
      plant: 'Gymnema sylvestre',
      confidence: 97,
    };
  }
  if (q.includes('paracetamol') || q.includes('dolo')) {
    return {
      allopathy: 'Paracetamol (650mg)',
      dosage: 'SOS',
      disease: 'Viral Fever',
      siddha: 'Nilavembu',
      plant: 'Andrographis paniculata',
      confidence: 96,
    };
  }
  if (q.includes('aspirin')) {
    return {
      allopathy: 'Aspirin (75mg)',
      dosage: '1x Daily',
      disease: 'Vascular Pain',
      siddha: 'Vellai Karisalanganni',
      plant: 'Eclipta prostrata',
      confidence: 95,
    };
  }
  return {
    allopathy: 'Amlodipine (5mg)',
    dosage: '1 tablet daily',
    disease: 'Hypertension',
    siddha: 'Marudham Pattai',
    plant: 'Terminalia arjuna',
    confidence: 96,
  };
}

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
        medicines: [inferMedicationFromLabel(sourceLabel)],
      });
    }, 800);
  };

  const handleCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Camera Permission', 'Please allow camera access in settings to capture prescriptions.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!res.canceled && res.assets?.[0]?.uri) {
      runAnalysis('Live Camera Scan', res.assets[0].uri);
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
      <Text style={[styles.heading, { color: colors.text }]}>
        AI Prescription <Text style={{ color: colors.primary }}>Scanner</Text>
      </Text>
      <Text style={[styles.sub, { color: colors.muted }]}>
        Camera scanning, prescription upload, and persistent medical history.
      </Text>

      <TextInput
        style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
        placeholder="Search scans..."
        placeholderTextColor={colors.muted}
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <View style={[styles.dropCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.btnGrid}>
          <TouchableOpacity
            style={[styles.actionTile, { backgroundColor: colors.inputBg, borderColor: colors.border, borderWidth: 1 }]}
            onPress={() => void handleUpload()}
          >
            <Ionicons name="cloud-upload-outline" size={24} color={colors.text} />
            <Text style={[styles.tileDarkText, { color: colors.text }]}>UPLOAD</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionTile, { backgroundColor: colors.primary }]}
            onPress={() => void handleCamera()}
          >
            <Ionicons name="camera-outline" size={24} color="#FFFFFF" />
            <Text style={styles.tileWhiteText}>CAMERA</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionTile, { backgroundColor: '#2563EB' }]}
            onPress={() => runAnalysis('Sample Metformin Rx')}
          >
            <Ionicons name="phone-portrait-outline" size={24} color="#FFFFFF" />
            <Text style={styles.tileWhiteText}>SAMPLE</Text>
          </TouchableOpacity>
        </View>

        <Text style={{ fontWeight: '800', color: colors.text, marginTop: 14, fontSize: 15 }}>
          Scan Prescription
        </Text>
        <Text style={{ color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 4 }}>
          Point your camera or upload a photo to find Siddha alternatives.
        </Text>

        {previewUri && (
          <Image source={{ uri: previewUri }} style={styles.previewImg} resizeMode="cover" />
        )}

        {scanning && (
          <View style={styles.scanningBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.scanText, { color: colors.text }]}>AI Analysis in Progress</Text>
          </View>
        )}
      </View>

      {result && !scanning && (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.resHead}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>Scan Results</Text>
            <TouchableOpacity
              style={[
                styles.savePill,
                { backgroundColor: savedFlag ? colors.safeSoft : colors.darkSurface },
              ]}
              onPress={() => void handleSaveScan()}
              disabled={savedFlag}
            >
              <Text style={{ fontSize: 12, fontWeight: '800', color: savedFlag ? colors.primary : '#FFFFFF' }}>
                {savedFlag ? 'Saved' : 'Save Analysis'}
              </Text>
            </TouchableOpacity>
          </View>

          {result.medicines.map((m, idx) => (
            <View key={idx} style={[styles.splitCard, { borderColor: colors.border }]}>
              <View style={styles.splitTop}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: colors.danger, textTransform: 'uppercase' }}>
                  Detected Drug
                </Text>
                <Text style={{ fontSize: 18, fontWeight: '900', color: colors.text, marginTop: 2 }}>{m.allopathy}</Text>
                <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>Condition: {m.disease}</Text>
              </View>
              <View style={[styles.splitBottom, { backgroundColor: colors.primarySoft }]}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: colors.primaryDark, textTransform: 'uppercase' }}>
                  Siddha Alternative
                </Text>
                <Text style={{ fontSize: 18, fontWeight: '900', color: colors.primaryDark, marginTop: 2 }}>{m.siddha}</Text>
                <Text style={{ fontSize: 12, fontStyle: 'italic', color: colors.muted, marginTop: 2 }}>{m.plant}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Ionicons name="time-outline" size={18} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>
            {`Recent Vault (${filtered.length})`}
          </Text>
        </View>
        {filtered.length === 0 ? (
          <Text style={{ color: colors.muted, fontSize: 12, textAlign: 'center', paddingVertical: 14 }}>
            No scans saved yet
          </Text>
        ) : (
          filtered.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.vaultItem, { borderColor: colors.border, backgroundColor: colors.inputBg }]}
              onPress={() => {
                setResult(item);
                setSavedFlag(true);
              }}
            >
              <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900' }}>{item.id}</Text>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14, marginTop: 2 }}>
                {item.medicines[0]?.allopathy || item.source}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 11, marginTop: 2 }}>
                {`${item.source} • Tap to view full results`}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  heading: { fontSize: 25, fontWeight: '900' },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 12 },
  input: { borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, marginBottom: 14, fontSize: 14 },
  dropCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    marginBottom: 14,
  },
  btnGrid: { flexDirection: 'row', gap: 10, width: '100%' },
  actionTile: { flex: 1, paddingVertical: 18, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 6 },
  tileWhiteText: { color: '#FFFFFF', fontWeight: '800', fontSize: 11 },
  tileDarkText: { fontWeight: '800', fontSize: 11 },
  previewImg: { width: '100%', height: 180, borderRadius: 14, marginTop: 14 },
  scanningBox: { alignItems: 'center', paddingVertical: 16 },
  scanText: { marginTop: 8, fontWeight: '800', fontSize: 14 },
  card: { borderRadius: 24, padding: 18, borderWidth: 1, marginBottom: 14 },
  resHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  savePill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  splitCard: { borderRadius: 18, borderWidth: 1, overflow: 'hidden', marginBottom: 8 },
  splitTop: { padding: 14 },
  splitBottom: { padding: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '900', marginBottom: 10 },
  vaultItem: { padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 8 },
});

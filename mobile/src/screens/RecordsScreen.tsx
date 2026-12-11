import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPECIALISTS_LIST } from '../data/siddhaData';
import {
  bookConsultation,
  ConsultationRecord,
  createPrescription,
  deletePrescription,
  loadConsultations,
  loadPrescriptions,
  PrescriptionRecord,
  SessionUser,
} from '../lib/supabase';
import { ThemeColors } from '../theme';

export type CareTab = 'rx' | 'consults' | 'specialists';

type Props = {
  user: SessionUser;
  colors: ThemeColors;
  initialTab?: CareTab;
};

export function RecordsScreen({ user, colors, initialTab = 'rx' }: Props) {
  const [section, setSection] = useState<CareTab>(initialTab);

  useEffect(() => {
    setSection(initialTab);
  }, [initialTab]);

  const [loading, setLoading] = useState(true);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);

  const [condition, setCondition] = useState('');
  const [doctor, setDoctor] = useState('Dr. A. Rajkumar, BSMS');
  const [medName, setMedName] = useState('');
  const [siddhaAlt, setSiddhaAlt] = useState('');

  const [consultType, setConsultType] = useState<'Appointment' | 'Chat' | 'Video'>('Video');
  const [specialist, setSpecialist] = useState('Dr. A. Rajkumar, BSMS');
  const [dateStr, setDateStr] = useState('2026-12-15 10:30 AM');
  const [notes, setNotes] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [rxRows, consRows] = await Promise.all([
        loadPrescriptions(user),
        loadConsultations(user),
      ]);
      setPrescriptions(rxRows);
      setConsultations(consRows);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleAddRx = async () => {
    if (!condition.trim() || !medName.trim()) {
      Alert.alert('Missing details', 'Please enter a condition and medicine name.');
      return;
    }
    const created = await createPrescription(user, condition, doctor, medName, siddhaAlt);
    setPrescriptions((prev) => [created, ...prev]);
    setCondition('');
    setMedName('');
    setSiddhaAlt('');
  };

  const handleDeleteRx = async (rxId: string) => {
    await deletePrescription(user, rxId);
    setPrescriptions((prev) => prev.filter((p) => p.id !== rxId));
  };

  const handleShareRx = async (rx: PrescriptionRecord) => {
    const meds = rx.medicines
      .map((m) => `- ${m.name} -> Siddha: ${m.siddhaAlternative} (${m.frequency})`)
      .join('\n');
    await Share.share({
      title: `PhytoPharm Prescription ${rx.id}`,
      message: `PhytoPharm Prescription ${rx.id}\nDate: ${rx.date}\nDoctor: ${rx.doctor}\nCondition: ${rx.condition}\n${meds}`,
    });
  };

  const handleBook = async () => {
    const booked = await bookConsultation(user, specialist, consultType, dateStr, notes);
    setConsultations((prev) => [booked, ...prev]);
    setNotes('');
    Alert.alert('Consultation Scheduled', `${booked.consultation_type} with ${booked.specialist_name}`);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.heading, { color: colors.text }]}>Patient Care & Records</Text>
          <Text style={[styles.sub, { color: colors.muted }]}>
            Prescriptions, consultations & verified Siddha specialists
          </Text>
        </View>
        <TouchableOpacity
          onPress={refresh}
          style={[styles.refreshBtn, { backgroundColor: colors.primarySoft }]}
        >
          <Ionicons name="refresh" size={18} color={colors.primaryDark} />
        </TouchableOpacity>
      </View>

      <View style={styles.pillRow}>
        {(
          [
            ['rx', `Rx (${prescriptions.length})`],
            ['consults', `Consults (${consultations.length})`],
            ['specialists', 'Specialists (5)'],
          ] as [CareTab, string][]
        ).map(([k, lbl]) => (
          <TouchableOpacity
            key={k}
            style={[styles.pill, { backgroundColor: section === k ? colors.primaryDark : colors.inputBg }]}
            onPress={() => setSection(k)}
          >
            <Text style={[styles.pillText, { color: section === k ? '#FFFFFF' : colors.muted }]}>
              {lbl}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 24 }} />
      ) : section === 'rx' ? (
        <View>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Save New Prescription</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Condition (e.g. Type 2 Diabetes)"
              placeholderTextColor={colors.muted}
              value={condition}
              onChangeText={setCondition}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Doctor Name"
              placeholderTextColor={colors.muted}
              value={doctor}
              onChangeText={setDoctor}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Allopathy Medicine (e.g. Metformin 500mg)"
              placeholderTextColor={colors.muted}
              value={medName}
              onChangeText={setMedName}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Siddha Alternative (e.g. Sirukurinjan)"
              placeholderTextColor={colors.muted}
              value={siddhaAlt}
              onChangeText={setSiddhaAlt}
            />
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={handleAddRx}>
              <Ionicons name="add-circle" size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>Save Prescription</Text>
            </TouchableOpacity>
          </View>

          {prescriptions.map((rx) => (
            <View key={rx.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.rxHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: colors.primaryDark }}>
                    {`${rx.id} • ${rx.date} • ${rx.status}`}
                  </Text>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>{rx.condition}</Text>
                  <Text style={{ fontSize: 13, color: colors.muted }}>{rx.doctor}</Text>
                </View>
                <TouchableOpacity onPress={() => void handleShareRx(rx)} style={{ padding: 6 }}>
                  <Ionicons name="share-outline" size={20} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => void handleDeleteRx(rx.id)} style={{ padding: 6 }}>
                  <Ionicons name="trash-outline" size={20} color={colors.danger} />
                </TouchableOpacity>
              </View>
              {rx.medicines.map((m, idx) => (
                <Text key={`${rx.id}-${idx}`} style={{ fontSize: 13, color: colors.text, marginTop: 4, fontWeight: '600' }}>
                  {`• ${m.name} -> ${m.siddhaAlternative} (${m.frequency})`}
                </Text>
              ))}
            </View>
          ))}
        </View>
      ) : section === 'consults' ? (
        <View>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Book Specialist Consultation</Text>
            <View style={styles.pillRow}>
              {(['Appointment', 'Chat', 'Video'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.pill,
                    { backgroundColor: consultType === t ? colors.primaryDark : colors.inputBg },
                  ]}
                  onPress={() => setConsultType(t)}
                >
                  <Text style={[styles.pillText, { color: consultType === t ? '#FFFFFF' : colors.muted }]}>
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Specialist Name"
              placeholderTextColor={colors.muted}
              value={specialist}
              onChangeText={setSpecialist}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Preferred Date & Time"
              placeholderTextColor={colors.muted}
              value={dateStr}
              onChangeText={setDateStr}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Symptoms or notes"
              placeholderTextColor={colors.muted}
              value={notes}
              onChangeText={setNotes}
            />
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={() => void handleBook()}>
              <Ionicons name="calendar" size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>Schedule Consultation</Text>
            </TouchableOpacity>
          </View>

          {consultations.length === 0 ? (
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={{ color: colors.muted }}>No consultations booked yet.</Text>
            </View>
          ) : (
            consultations.map((c) => (
              <View key={c.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: colors.primaryDark }}>
                  {`${c.consultation_type} • ${c.status}`}
                </Text>
                <Text style={[styles.cardTitle, { color: colors.text }]}>{c.specialist_name}</Text>
                <Text style={{ color: colors.muted, fontSize: 13 }}>{c.scheduled_date}</Text>
                {c.notes ? <Text style={{ color: colors.text, marginTop: 4 }}>{c.notes}</Text> : null}
              </View>
            ))
          )}
        </View>
      ) : (
        <View>
          {SPECIALISTS_LIST.map((doc) => (
            <View key={doc.email} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: colors.primaryDark }}>{doc.specialty}</Text>
              <Text style={[styles.cardTitle, { color: colors.text, marginTop: 2 }]}>{doc.name}</Text>
              <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 4 }}>{doc.address}</Text>
              <Text style={{ fontSize: 12, color: colors.text, marginBottom: 4 }}>{`Hours: ${doc.hours}`}</Text>
              <Text style={{ fontSize: 12, color: colors.primaryDark, fontWeight: '700', marginBottom: 10 }}>
                {`${doc.phone} • ${doc.email}`}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: colors.primarySoft }]}
                  onPress={() => void Linking.openURL(`tel:${doc.phone.replace(/\s+/g, '')}`)}
                >
                  <Ionicons name="call" size={14} color={colors.primaryDark} />
                  <Text style={{ color: colors.primaryDark, fontWeight: '800', fontSize: 12 }}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: colors.primary }]}
                  onPress={() => {
                    setSpecialist(doc.name);
                    setSection('consults');
                  }}
                >
                  <Ionicons name="calendar" size={14} color="#FFFFFF" />
                  <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 12 }}>Book Visit</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  heading: { fontSize: 24, fontWeight: '900' },
  sub: { fontSize: 12, marginTop: 2 },
  refreshBtn: { padding: 10, borderRadius: 12 },
  pillRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  pill: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  pillText: { fontSize: 12, fontWeight: '700' },
  card: { borderRadius: 18, padding: 16, borderWidth: 1, marginBottom: 14 },
  cardTitle: { fontSize: 16, fontWeight: '800', marginBottom: 6 },
  rxHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, marginBottom: 12 },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  smallBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
import { COLORS, sharedStyles } from '../theme';

type Props = {
  user: SessionUser;
};

export function RecordsScreen({ user }: Props) {
  const [section, setSection] = useState<'rx' | 'consults'>('rx');
  const [loading, setLoading] = useState(true);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);

  // New Rx form
  const [condition, setCondition] = useState('');
  const [doctor, setDoctor] = useState('Dr. A. Rajkumar, BSMS');
  const [medName, setMedName] = useState('');
  const [siddhaAlt, setSiddhaAlt] = useState('');

  // New Consultation form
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

  const handleBook = async () => {
    const booked = await bookConsultation(user, specialist, consultType, dateStr, notes);
    setConsultations((prev) => [booked, ...prev]);
    setNotes('');
    Alert.alert('Consultation Scheduled', `${booked.consultation_type} with ${booked.specialist_name}`);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.heading}>Patient Records</Text>
          <Text style={styles.subheading}>Synced across Web & Android via Supabase</Text>
        </View>
        <TouchableOpacity onPress={refresh} style={styles.refreshBtn}>
          <Ionicons name="refresh" size={18} color={COLORS.primaryDark} />
        </TouchableOpacity>
      </View>

      <View style={styles.pillRow}>
        <TouchableOpacity
          style={[styles.pill, section === 'rx' && styles.pillActive]}
          onPress={() => setSection('rx')}
        >
          <Text style={[styles.pillText, section === 'rx' && styles.pillTextActive]}>
            Prescriptions ({prescriptions.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.pill, section === 'consults' && styles.pillActive]}
          onPress={() => setSection('consults')}
        >
          <Text style={[styles.pillText, section === 'consults' && styles.pillTextActive]}>
            Consultations ({consultations.length})
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 24 }} />
      ) : section === 'rx' ? (
        <View>
          <View style={sharedStyles.card}>
            <Text style={styles.cardTitle}>Save New Prescription</Text>
            <TextInput
              style={sharedStyles.input}
              placeholder="Condition (e.g. Type 2 Diabetes)"
              value={condition}
              onChangeText={setCondition}
            />
            <TextInput
              style={sharedStyles.input}
              placeholder="Doctor Name"
              value={doctor}
              onChangeText={setDoctor}
            />
            <TextInput
              style={sharedStyles.input}
              placeholder="Allopathy Medicine (e.g. Metformin 500mg)"
              value={medName}
              onChangeText={setMedName}
            />
            <TextInput
              style={sharedStyles.input}
              placeholder="Siddha Alternative (e.g. Sirukurinjan)"
              value={siddhaAlt}
              onChangeText={setSiddhaAlt}
            />
            <TouchableOpacity style={sharedStyles.primaryBtn} onPress={handleAddRx}>
              <Ionicons name="add-circle" size={18} color="#FFFFFF" />
              <Text style={sharedStyles.primaryBtnText}>Save Prescription</Text>
            </TouchableOpacity>
          </View>

          {prescriptions.map((rx) => (
            <View key={rx.id} style={sharedStyles.card}>
              <View style={styles.rxHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rxCode}>{`${rx.id} • ${rx.date}`}</Text>
                  <Text style={styles.cardTitle}>{rx.condition}</Text>
                  <Text style={styles.meta}>{rx.doctor}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteRx(rx.id)} style={{ padding: 6 }}>
                  <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </View>
              {rx.medicines.map((m, idx) => (
                <Text key={`${rx.id}-${idx}`} style={styles.medRow}>
                  {`• ${m.name} -> ${m.siddhaAlternative} (${m.frequency})`}
                </Text>
              ))}
            </View>
          ))}
        </View>
      ) : (
        <View>
          <View style={sharedStyles.card}>
            <Text style={styles.cardTitle}>Book Specialist Consultation</Text>
            <View style={styles.pillRow}>
              {(['Appointment', 'Chat', 'Video'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.pill, consultType === t && styles.pillActive]}
                  onPress={() => setConsultType(t)}
                >
                  <Text style={[styles.pillText, consultType === t && styles.pillTextActive]}>
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={sharedStyles.input}
              placeholder="Specialist Name"
              value={specialist}
              onChangeText={setSpecialist}
            />
            <TextInput
              style={sharedStyles.input}
              placeholder="Preferred Date & Time"
              value={dateStr}
              onChangeText={setDateStr}
            />
            <TextInput
              style={sharedStyles.input}
              placeholder="Symptoms or notes"
              value={notes}
              onChangeText={setNotes}
            />
            <TouchableOpacity style={sharedStyles.primaryBtn} onPress={handleBook}>
              <Ionicons name="calendar" size={18} color="#FFFFFF" />
              <Text style={sharedStyles.primaryBtnText}>Schedule Consultation</Text>
            </TouchableOpacity>
          </View>

          {consultations.length === 0 ? (
            <View style={sharedStyles.card}>
              <Text style={styles.meta}>No consultations booked yet.</Text>
            </View>
          ) : (
            consultations.map((c) => (
              <View key={c.id} style={sharedStyles.card}>
                <Text style={styles.rxCode}>{`${c.consultation_type} • ${c.status}`}</Text>
                <Text style={styles.cardTitle}>{c.specialist_name}</Text>
                <Text style={styles.meta}>{c.scheduled_date}</Text>
                {c.notes ? <Text style={styles.medRow}>{c.notes}</Text> : null}
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  heading: { fontSize: 26, fontWeight: '900', color: COLORS.text },
  subheading: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  refreshBtn: { backgroundColor: COLORS.primarySoft, padding: 10, borderRadius: 12 },
  pillRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  pill: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: '#E2E8F0', alignItems: 'center' },
  pillActive: { backgroundColor: COLORS.primaryDark },
  pillText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  pillTextActive: { color: '#FFFFFF' },
  cardTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  rxHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  rxCode: { fontSize: 11, fontWeight: '800', color: COLORS.primaryDark, marginBottom: 2 },
  meta: { fontSize: 13, color: COLORS.muted },
  medRow: { fontSize: 13, color: COLORS.text, marginTop: 4, fontWeight: '600' },
});

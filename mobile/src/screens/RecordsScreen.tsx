import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppRoute } from '../components/DrawerMenu';
import { SPECIALISTS_LIST } from '../data/siddhaData';
import {
  bookConsultation,
  cancelConsultation,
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
  activeTab: CareTab;
  onNavigate: (route: AppRoute) => void;
};

export function RecordsScreen({ user, colors, activeTab, onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [condition, setCondition] = useState('');
  const [doctor, setDoctor] = useState('Dr. A. Rajkumar, BSMS');
  const [medName, setMedName] = useState('');
  const [siddhaAlt, setSiddhaAlt] = useState('');

  const [modalType, setModalType] = useState<'Appointment' | 'Chat' | 'Video' | null>(null);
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
      Alert.alert('Missing details', 'Please enter condition and medicine name.');
      return;
    }
    const created = await createPrescription(user, condition, doctor, medName, siddhaAlt);
    setPrescriptions((prev) => [created, ...prev]);
    setCondition('');
    setMedName('');
    setSiddhaAlt('');
    setShowAddModal(false);
  };

  const handleDeleteRx = async (rxId: string) => {
    await deletePrescription(user, rxId);
    setPrescriptions((prev) => prev.filter((p) => p.id !== rxId));
  };

  const handleShareRx = async (rx: PrescriptionRecord) => {
    await Share.share({
      title: `${rx.id}-report.json`,
      message: JSON.stringify(rx, null, 2),
    });
  };

  const handleBook = async () => {
    if (!modalType) return;
    const booked = await bookConsultation(user, specialist, modalType, dateStr, notes);
    setConsultations((prev) => [booked, ...prev]);
    setNotes('');
    setModalType(null);
    Alert.alert('Consultation Scheduled', `${booked.consultation_type} confirmed with ${booked.specialist_name}`);
  };

  const handleCancel = async (id: string) => {
    await cancelConsultation(user, id);
    setConsultations((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 32 }} />
      ) : activeTab === 'rx' ? (
        <View>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.heading, { color: colors.text }]}>Saved Prescriptions</Text>
              <Text style={{ fontSize: 12, color: colors.muted }}>
                Store scanned prescriptions, track medicine history, and export reports.
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
              onPress={() => setShowAddModal(true)}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 12 }}>Add</Text>
            </TouchableOpacity>
          </View>

          {prescriptions.map((rx) => (
            <View key={rx.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.rxHeader}>
                <View style={[styles.rxIcon, { backgroundColor: colors.safeSoft }]}>
                  <Ionicons name="document-text-outline" size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>{rx.condition}</Text>
                  <Text style={{ fontSize: 11, color: colors.muted }}>{`${rx.id} • ${rx.doctor} • ${rx.date}`}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: rx.status === 'Active' ? '#DCFCE7' : colors.inputBg },
                  ]}
                >
                  <Text style={{ fontSize: 10, fontWeight: '900', color: rx.status === 'Active' ? '#15803D' : colors.muted }}>
                    {rx.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              {rx.medicines.map((m, idx) => (
                <View key={`${rx.id}-${idx}`} style={[styles.medRowBox, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800', color: colors.text, fontSize: 14 }}>{m.name}</Text>
                    <Text style={{ fontSize: 11, color: colors.muted }}>{m.frequency}</Text>
                  </View>
                  <View style={[styles.siddhaBadge, { backgroundColor: colors.safeSoft }]}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: colors.primaryDark }}>
                      {`Siddha: ${m.siddhaAlternative}`}
                    </Text>
                  </View>
                </View>
              ))}

              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.border }]}
                  onPress={() => void handleShareRx(rx)}
                >
                  <Ionicons name="download-outline" size={16} color={colors.primaryDark} />
                  <Text style={{ color: colors.primaryDark, fontWeight: '800', fontSize: 12 }}>Export Report</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: '#FECACA' }]}
                  onPress={() => void handleDeleteRx(rx.id)}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  <Text style={{ color: colors.danger, fontWeight: '800', fontSize: 12 }}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ) : activeTab === 'consults' ? (
        <View>
          <Text style={[styles.heading, { color: colors.text }]}>Doctor Consultation</Text>
          <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 14 }}>
            Connect with certified Siddha practitioners for personalized holistic care.
          </Text>

          {[
            {
              type: 'Appointment' as const,
              title: 'Book Appointment',
              desc: 'Schedule an in-person or online consultation with our certified Siddha experts.',
              cta: 'Book Now',
              accent: colors.primary,
              bg: colors.safeSoft,
              icon: 'calendar-outline' as const,
            },
            {
              type: 'Chat' as const,
              title: 'Chat with Doctor',
              desc: 'Message your assigned Siddha practitioner directly for quick follow-ups.',
              cta: 'Start Chat',
              accent: '#2563EB',
              bg: '#EFF6FF',
              icon: 'chatbubble-ellipses-outline' as const,
            },
            {
              type: 'Video' as const,
              title: 'Video Consultation',
              desc: 'Join your scheduled live virtual consultation with a practitioner from home.',
              cta: 'Join Waiting Room',
              accent: '#7C3AED',
              bg: '#F5F3FF',
              icon: 'videocam-outline' as const,
            },
          ].map((c) => (
            <View key={c.type} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.rxIcon, { backgroundColor: c.bg, marginBottom: 10 }]}>
                <Ionicons name={c.icon} size={22} color={c.accent} />
              </View>
              <Text style={[styles.cardTitle, { color: colors.text, fontSize: 19 }]}>{c.title}</Text>
              <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 14 }}>{c.desc}</Text>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: c.type === 'Appointment' ? colors.primary : c.bg, borderWidth: 1, borderColor: colors.border }]}
                onPress={() => setModalType(c.type)}
              >
                <Text style={{ fontWeight: '800', color: c.type === 'Appointment' ? '#FFFFFF' : c.accent }}>
                  {`${c.cta} →`}
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.rxIcon, { backgroundColor: '#FFFBEB', marginBottom: 10 }]}>
              <Ionicons name="document-text-outline" size={22} color="#D97706" />
            </View>
            <Text style={[styles.cardTitle, { color: colors.text, fontSize: 19 }]}>Prescription History</Text>
            <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 14 }}>
              Access past medical records, dietary recommendations, and Siddha formulations.
            </Text>
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A' }]}
              onPress={() => onNavigate('prescriptions')}
            >
              <Text style={{ fontWeight: '800', color: '#B45309' }}>View History →</Text>
            </TouchableOpacity>
          </View>

          {consultations.length > 0 && (
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{`Scheduled Sessions (${consultations.length})`}</Text>
              {consultations.map((c) => (
                <View key={c.id} style={[styles.medRowBox, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 10, fontWeight: '900', color: colors.primary }}>{`${c.consultation_type} • ${c.status}`}</Text>
                    <Text style={{ fontWeight: '800', color: colors.text }}>{c.specialist_name}</Text>
                    <Text style={{ fontSize: 12, color: colors.muted }}>{c.scheduled_date}</Text>
                  </View>
                  <TouchableOpacity onPress={() => void handleCancel(c.id)} style={{ padding: 8 }}>
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>
      ) : (
        <View>
          <Text style={[styles.heading, { color: colors.text }]}>
            Siddha <Text style={{ color: colors.primary }}>Specialist Directory</Text>
          </Text>
          <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 14 }}>
            Verified clinical practitioners specializing in traditional Siddha healing.
          </Text>
          {SPECIALISTS_LIST.map((doc) => (
            <View key={doc.email} style={[styles.specCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={{ padding: 16 }}>
                <Text style={{ fontSize: 10, fontWeight: '900', color: colors.primary, textTransform: 'uppercase' }}>
                  {doc.specialty}
                </Text>
                <Text style={[styles.cardTitle, { color: colors.text, fontSize: 18, marginTop: 2 }]}>{doc.name}</Text>
                <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 6 }}>{doc.address}</Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.text, marginBottom: 4 }}>{doc.phone}</Text>
                <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 4 }}>{doc.hours}</Text>
                <TouchableOpacity onPress={() => void Linking.openURL(`mailto:${doc.email}`)}>
                  <Text style={{ fontSize: 12, color: '#2563EB', textDecorationLine: 'underline' }}>{doc.email}</Text>
                </TouchableOpacity>
              </View>
              <View style={[styles.specFooter, { backgroundColor: colors.darkSurface }]}>
                <TouchableOpacity onPress={() => void Linking.openURL(`tel:${doc.phone.replace(/\s+/g, '')}`)}>
                  <Text style={{ color: '#94A3B8', fontSize: 11, fontWeight: '800' }}>CALL CLINIC</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 }}
                  onPress={() => {
                    setSpecialist(doc.name);
                    onNavigate('consult');
                    setModalType('Appointment');
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 12 }}>Book Visit →</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Add Rx Modal */}
      <Modal visible={showAddModal} transparent animationType="slide" onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.cardTitle, { color: colors.text, fontSize: 19 }]}>Add Prescription</Text>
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
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                style={[styles.smallBtn, { backgroundColor: colors.inputBg }]}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={{ color: colors.text, fontWeight: '800' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.smallBtn, { backgroundColor: colors.primary }]}
                onPress={() => void handleAddRx()}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Save Rx</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Book Consultation Modal */}
      <Modal visible={Boolean(modalType)} transparent animationType="slide" onRequestClose={() => setModalType(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.cardTitle, { color: colors.text, fontSize: 19 }]}>
              {`Schedule ${modalType || 'Consultation'}`}
            </Text>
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
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                style={[styles.smallBtn, { backgroundColor: colors.inputBg }]}
                onPress={() => setModalType(null)}
              >
                <Text style={{ color: colors.text, fontWeight: '800' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.smallBtn, { backgroundColor: colors.primary }]}
                onPress={() => void handleBook()}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  heading: { fontSize: 24, fontWeight: '900' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  card: { borderRadius: 24, padding: 18, borderWidth: 1, marginBottom: 14 },
  rxHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  rxIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '800', marginBottom: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  medRowBox: { padding: 12, borderRadius: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  siddhaBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  smallBtn: { flex: 1, paddingVertical: 11, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  btn: { borderRadius: 14, paddingVertical: 13, alignItems: 'center', justifyContent: 'center' },
  specCard: { borderRadius: 24, borderWidth: 1, overflow: 'hidden', marginBottom: 14 },
  specFooter: { paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 },
  modalCard: { borderRadius: 24, padding: 20 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, marginBottom: 12 },
});

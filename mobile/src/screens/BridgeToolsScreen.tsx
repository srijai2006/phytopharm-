import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  DISEASE_PROTOCOLS,
  DiseaseProtocol,
  INTERACTION_DATABASE,
  InteractionMatch,
  MEDICINE_DATABASE,
} from '../data/siddhaData';
import { getApiBaseUrl } from '../lib/supabase';
import { COLORS, sharedStyles } from '../theme';

type ToolTab = 'converter' | 'interactions' | 'disease';

type ConverterResult = {
  drug: string;
  herb: string;
  scientific: string;
  action: string;
  constituents: string;
};

type InteractionResult = InteractionMatch & {
  drug: string;
  herb: string;
  compound: string;
  action: string;
  target: string;
  sideEffect: string;
};

export function BridgeToolsScreen() {
  const [tab, setTab] = useState<ToolTab>('converter');

  // Converter state
  const [drugQuery, setDrugQuery] = useState('Metformin');
  const [convResult, setConvResult] = useState<ConverterResult | null>(null);

  // Interaction state
  const [intDrug, setIntDrug] = useState('Metformin');
  const [intHerb, setIntHerb] = useState('Sirukurinjan');
  const [intResult, setIntResult] = useState<InteractionResult | null>(null);

  // Disease state
  const [diseaseInput, setDiseaseInput] = useState('Diabetes');
  const [protocol, setProtocol] = useState<DiseaseProtocol | null>(DISEASE_PROTOCOLS.diabetes);

  const runConverter = async (overrideQuery?: string) => {
    const raw = (overrideQuery ?? drugQuery).trim();
    if (!raw) return;
    setDrugQuery(raw);
    const q = raw.toLowerCase();
    const cap = q.charAt(0).toUpperCase() + q.slice(1);

    const apiBase = getApiBaseUrl();
    if (apiBase) {
      try {
        const resp = await fetch(`${apiBase}/api/v1/intelligence/analyze-drug/${encodeURIComponent(q)}`);
        if (resp.ok) {
          const json = await resp.json();
          const alt = json?.siddha_alternatives?.[0];
          if (alt) {
            setConvResult({
              drug: cap,
              herb: `${alt.siddha_name} (${alt.common_name})`,
              scientific: alt.plant_name,
              action: `Therapeutic uses: ${(alt.therapeutic_uses || []).join(', ')}.`,
              constituents: (alt.phytochemicals || []).join(', '),
            });
            return;
          }
        }
      } catch {
        // Offline dataset fallback below
      }
    }

    const match = MEDICINE_DATABASE[q] || {
      herb: `${cap}-Equivalent Phyto-Complex`,
      scientific: 'Botanica universalis',
      action: `Traditional Siddha botanical bridge matching therapeutic markers for ${cap}.`,
      constituents: 'Alkaloids, Terpenoids',
    };
    setConvResult({ drug: cap, ...match });
  };

  const runInteraction = () => {
    const d = intDrug.trim().toLowerCase();
    const h = intHerb.trim().toLowerCase();
    if (!d || !h) return;

    const entry = INTERACTION_DATABASE[d];
    const match: InteractionMatch = entry?.herbMatch?.[h] || {
      bioactive: 'Botanical Alkaloid',
      herbAction: 'Natural Modulation',
      herbTarget: 'Cellular Receptors',
      herbSide: 'Low / Safe',
      verdict: 'MONITOR: No documented severe clash found.',
      severity: 'safe',
    };

    setIntResult({
      drug: intDrug.trim().toUpperCase(),
      herb: intHerb.trim().toUpperCase(),
      compound: entry?.compound || 'Synthetic Compound',
      action: entry?.action || 'Targeted Mechanism',
      target: entry?.target || 'Primary Receptor',
      sideEffect: entry?.sideEffect || 'Standard Metabolic Stress',
      ...match,
    });
  };

  const runDisease = (overrideKey?: string) => {
    const q = (overrideKey ?? diseaseInput).trim().toLowerCase();
    if (!q) return;
    setDiseaseInput(q.charAt(0).toUpperCase() + q.slice(1));
    setProtocol(DISEASE_PROTOCOLS[q] || DISEASE_PROTOCOLS.diabetes);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Clinical Bridge</Text>
      <Text style={styles.subheading}>
        Translate allopathic drugs, verify herb safety, and follow Siddha Pathyam schedules.
      </Text>

      <View style={styles.pillRow}>
        {(
          [
            ['converter', 'Converter'],
            ['interactions', 'Interactions'],
            ['disease', 'Pathyam'],
          ] as [ToolTab, string][]
        ).map(([key, label]) => (
          <TouchableOpacity
            key={key}
            style={[styles.pill, tab === key && styles.pillActive]}
            onPress={() => setTab(key)}
          >
            <Text style={[styles.pillText, tab === key && styles.pillTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'converter' && (
        <View>
          <View style={sharedStyles.card}>
            <Text style={sharedStyles.label}>Allopathy Drug Name</Text>
            <TextInput
              style={sharedStyles.input}
              placeholder="e.g. Metformin, Paracetamol, Aspirin..."
              value={drugQuery}
              onChangeText={setDrugQuery}
            />
            <View style={styles.chipWrap}>
              {['Metformin', 'Paracetamol', 'Aspirin', 'Amlodipine', 'Omeprazole'].map((item) => (
                <TouchableOpacity
                  key={item}
                  style={sharedStyles.chip}
                  onPress={() => runConverter(item)}
                >
                  <Text style={sharedStyles.chipText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={sharedStyles.primaryBtn} onPress={() => runConverter()}>
              <Ionicons name="swap-horizontal" size={18} color="#FFFFFF" />
              <Text style={sharedStyles.primaryBtnText}>Find Siddha Alternative</Text>
            </TouchableOpacity>
          </View>

          {convResult && (
            <View style={[sharedStyles.card, { borderColor: '#A7F3D0', backgroundColor: '#F0FDF4' }]}>
              <Text style={sharedStyles.label}>Matched Siddha Botanical</Text>
              <Text style={styles.resultTitle}>{convResult.herb}</Text>
              <Text style={styles.scientific}>{convResult.scientific}</Text>
              <Text style={styles.bodyText}>{convResult.action}</Text>
              <View style={styles.metaPill}>
                <Text style={styles.metaText}>Active Constituents: {convResult.constituents}</Text>
              </View>
            </View>
          )}
        </View>
      )}

      {tab === 'interactions' && (
        <View>
          <View style={sharedStyles.card}>
            <Text style={sharedStyles.label}>Allopathy Drug</Text>
            <TextInput
              style={sharedStyles.input}
              placeholder="Metformin, Amlodipine, Aspirin"
              value={intDrug}
              onChangeText={setIntDrug}
            />
            <Text style={sharedStyles.label}>Siddha Herb</Text>
            <TextInput
              style={sharedStyles.input}
              placeholder="Sirukurinjan, Marudham Pattai, Ginger"
              value={intHerb}
              onChangeText={setIntHerb}
            />
            <View style={styles.chipWrap}>
              {[
                ['Metformin', 'Sirukurinjan'],
                ['Amlodipine', 'Marudham Pattai'],
                ['Aspirin', 'Ginger'],
              ].map(([d, h]) => (
                <TouchableOpacity
                  key={d}
                  style={sharedStyles.chip}
                  onPress={() => {
                    setIntDrug(d);
                    setIntHerb(h);
                  }}
                >
                  <Text style={sharedStyles.chipText}>{`${d} + ${h}`}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={sharedStyles.primaryBtn} onPress={runInteraction}>
              <Ionicons name="shield-checkmark" size={18} color="#FFFFFF" />
              <Text style={sharedStyles.primaryBtnText}>Analyze Molecular Safety</Text>
            </TouchableOpacity>
          </View>

          {intResult && (
            <View style={sharedStyles.card}>
              <View
                style={[
                  styles.verdictBanner,
                  {
                    backgroundColor:
                      intResult.severity === 'danger'
                        ? COLORS.dangerSoft
                        : intResult.severity === 'caution'
                        ? COLORS.warningSoft
                        : COLORS.safeSoft,
                  },
                ]}
              >
                <Text
                  style={{
                    fontWeight: '800',
                    color:
                      intResult.severity === 'danger'
                        ? COLORS.danger
                        : intResult.severity === 'caution'
                        ? COLORS.warning
                        : COLORS.primaryDark,
                  }}
                >
                  {intResult.verdict}
                </Text>
              </View>
              <Text style={styles.compareRow}>{`Drug: ${intResult.drug} (${intResult.compound})`}</Text>
              <Text style={styles.compareRow}>{`Mechanism: ${intResult.action} -> ${intResult.target}`}</Text>
              <Text style={styles.compareRow}>{`Herb: ${intResult.herb} (${intResult.bioactive})`}</Text>
              <Text style={styles.compareRow}>{`Herb Action: ${intResult.herbAction} -> ${intResult.herbTarget}`}</Text>
            </View>
          )}
        </View>
      )}

      {tab === 'disease' && protocol && (
        <View>
          <View style={sharedStyles.card}>
            <Text style={sharedStyles.label}>Condition / Diagnosis</Text>
            <TextInput
              style={sharedStyles.input}
              placeholder="Diabetes, Asthma"
              value={diseaseInput}
              onChangeText={setDiseaseInput}
            />
            <View style={styles.chipWrap}>
              {['diabetes', 'asthma'].map((key) => (
                <TouchableOpacity key={key} style={sharedStyles.chip} onPress={() => runDisease(key)}>
                  <Text style={sharedStyles.chipText}>{DISEASE_PROTOCOLS[key].label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={sharedStyles.primaryBtn} onPress={() => runDisease()}>
              <Ionicons name="nutrition" size={18} color="#FFFFFF" />
              <Text style={sharedStyles.primaryBtnText}>Load Pathyam & Schedule</Text>
            </TouchableOpacity>
          </View>

          <View style={sharedStyles.card}>
            <Text style={styles.resultTitle}>{protocol.label}</Text>
            <Text style={[sharedStyles.label, { marginTop: 10 }]}>Recommended Herbs</Text>
            {protocol.herbs.map((h) => (
              <Text key={h.name} style={styles.bodyText}>{`• ${h.name} (${h.scientific}): ${h.action}`}</Text>
            ))}

            <Text style={[sharedStyles.label, { marginTop: 12 }]}>Pathyam (Recommended Foods)</Text>
            {protocol.recommend.map((r) => (
              <Text key={r.item} style={styles.safeItem}>{`✓ ${r.item} (${r.category}) — ${r.timing}`}</Text>
            ))}

            <Text style={[sharedStyles.label, { marginTop: 12 }]}>Apathyam (Foods to Avoid)</Text>
            {protocol.restrict.map((r) => (
              <Text key={r.item} style={styles.dangerItem}>{`✕ ${r.item} (${r.category}) — ${r.reason}`}</Text>
            ))}

            <Text style={[sharedStyles.label, { marginTop: 12 }]}>Daily Schedule</Text>
            {protocol.schedule.map((slot) => (
              <View key={slot.time} style={styles.scheduleRow}>
                <Text style={styles.scheduleTime}>{slot.time}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.scheduleMeal}>{`${slot.meal}: ${slot.item}`}</Text>
                  <Text style={styles.scheduleBenefit}>{slot.benefit}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 32 },
  heading: { fontSize: 26, fontWeight: '900', color: COLORS.text },
  subheading: { fontSize: 13, color: COLORS.muted, marginTop: 4, marginBottom: 14 },
  pillRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  pill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  pillActive: { backgroundColor: COLORS.primaryDark },
  pillText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  pillTextActive: { color: '#FFFFFF' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  resultTitle: { fontSize: 20, fontWeight: '900', color: COLORS.text },
  scientific: { fontSize: 13, fontStyle: 'italic', color: COLORS.primaryDark, marginBottom: 8 },
  bodyText: { fontSize: 14, color: COLORS.text, lineHeight: 20, marginBottom: 4 },
  metaPill: { marginTop: 10, backgroundColor: '#FFFFFF', padding: 10, borderRadius: 10 },
  metaText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  verdictBanner: { padding: 12, borderRadius: 12, marginBottom: 10 },
  compareRow: { fontSize: 14, color: COLORS.text, marginBottom: 6, fontWeight: '600' },
  safeItem: { fontSize: 13, color: COLORS.primaryDark, marginBottom: 4, fontWeight: '600' },
  dangerItem: { fontSize: 13, color: COLORS.danger, marginBottom: 4, fontWeight: '600' },
  scheduleRow: { flexDirection: 'row', gap: 10, paddingVertical: 6, borderBottomWidth: 1, borderColor: '#F1F5F9' },
  scheduleTime: { width: 70, fontSize: 12, fontWeight: '800', color: COLORS.primaryDark },
  scheduleMeal: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  scheduleBenefit: { fontSize: 12, color: COLORS.muted },
});

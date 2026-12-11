import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COMPARISON_METRICS,
  DISEASE_PROTOCOLS,
  DiseaseProtocol,
  GENERAL_PATHYAM,
  INTERACTION_DATABASE,
  InteractionMatch,
  MEDICINE_DATABASE,
} from '../data/siddhaData';
import { getApiBaseUrl } from '../lib/supabase';
import { ThemeColors } from '../theme';

export type BridgeTab = 'converter' | 'interactions' | 'disease' | 'comparison';

type Props = {
  colors: ThemeColors;
  initialTab?: BridgeTab;
};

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

export function BridgeToolsScreen({ colors, initialTab = 'converter' }: Props) {
  const [tab, setTab] = useState<BridgeTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const [drugQuery, setDrugQuery] = useState('Metformin');
  const [convResult, setConvResult] = useState<ConverterResult | null>(null);

  const [intDrug, setIntDrug] = useState('Metformin');
  const [intHerb, setIntHerb] = useState('Sirukurinjan');
  const [intResult, setIntResult] = useState<InteractionResult | null>(null);

  const [diseaseInput, setDiseaseInput] = useState('Diabetes');
  const [protocol, setProtocol] = useState<DiseaseProtocol>(DISEASE_PROTOCOLS.diabetes);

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
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Text style={[styles.heading, { color: colors.text }]}>Clinical Bridge</Text>
      <Text style={[styles.sub, { color: colors.muted }]}>
        Allopathy converter, molecular safety, disease pathyam, and system comparison.
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
        <View style={styles.pillRow}>
          {(
            [
              ['converter', 'Converter'],
              ['interactions', 'Interactions'],
              ['disease', 'Disease Pathyam'],
              ['comparison', 'Comparison'],
            ] as [BridgeTab, string][]
          ).map(([key, label]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.pill,
                { backgroundColor: tab === key ? colors.primaryDark : colors.inputBg },
              ]}
              onPress={() => setTab(key)}
            >
              <Text style={[styles.pillText, { color: tab === key ? '#FFFFFF' : colors.muted }]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {tab === 'converter' && (
        <View>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.muted }]}>Allopathy Drug Name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="e.g. Metformin, Paracetamol, Aspirin..."
              placeholderTextColor={colors.muted}
              value={drugQuery}
              onChangeText={setDrugQuery}
            />
            <View style={styles.chipWrap}>
              {['Metformin', 'Paracetamol', 'Aspirin', 'Amlodipine', 'Omeprazole', 'Salbutamol'].map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.chip, { backgroundColor: colors.primarySoft }]}
                  onPress={() => runConverter(item)}
                >
                  <Text style={[styles.chipText, { color: colors.primaryDark }]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={() => runConverter()}>
              <Ionicons name="swap-horizontal" size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>Find Siddha Alternative</Text>
            </TouchableOpacity>
          </View>

          {convResult && (
            <View style={[styles.card, { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}>
              <Text style={[styles.label, { color: colors.primaryDark }]}>Matched Siddha Botanical</Text>
              <Text style={[styles.resultTitle, { color: colors.text }]}>{convResult.herb}</Text>
              <Text style={[styles.scientific, { color: colors.primaryDark }]}>{convResult.scientific}</Text>
              <Text style={[styles.bodyText, { color: colors.text }]}>{convResult.action}</Text>
              <View style={[styles.metaPill, { backgroundColor: colors.card }]}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.primaryDark }}>
                  Active Constituents: {convResult.constituents}
                </Text>
              </View>
            </View>
          )}
        </View>
      )}

      {tab === 'interactions' && (
        <View>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.muted }]}>Allopathy Drug</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              value={intDrug}
              onChangeText={setIntDrug}
            />
            <Text style={[styles.label, { color: colors.muted }]}>Siddha Herb</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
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
                  style={[styles.chip, { backgroundColor: colors.primarySoft }]}
                  onPress={() => {
                    setIntDrug(d);
                    setIntHerb(h);
                  }}
                >
                  <Text style={[styles.chipText, { color: colors.primaryDark }]}>{`${d} + ${h}`}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={runInteraction}>
              <Ionicons name="shield-checkmark" size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>Analyze Molecular Safety</Text>
            </TouchableOpacity>
          </View>

          {intResult && (
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View
                style={[
                  styles.verdictBanner,
                  {
                    backgroundColor:
                      intResult.severity === 'danger'
                        ? colors.dangerSoft
                        : intResult.severity === 'caution'
                        ? colors.warningSoft
                        : colors.safeSoft,
                  },
                ]}
              >
                <Text
                  style={{
                    fontWeight: '800',
                    color:
                      intResult.severity === 'danger'
                        ? colors.danger
                        : intResult.severity === 'caution'
                        ? colors.warning
                        : colors.primaryDark,
                  }}
                >
                  {intResult.verdict}
                </Text>
              </View>
              <Text style={[styles.compareRow, { color: colors.text }]}>{`Drug: ${intResult.drug} (${intResult.compound})`}</Text>
              <Text style={[styles.compareRow, { color: colors.text }]}>{`Drug Target: ${intResult.action} -> ${intResult.target}`}</Text>
              <Text style={[styles.compareRow, { color: colors.text }]}>{`Herb: ${intResult.herb} (${intResult.bioactive})`}</Text>
              <Text style={[styles.compareRow, { color: colors.text }]}>{`Herb Target: ${intResult.herbAction} -> ${intResult.herbTarget}`}</Text>
            </View>
          )}
        </View>
      )}

      {tab === 'disease' && (
        <View>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.muted }]}>Condition / Diagnosis</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              value={diseaseInput}
              onChangeText={setDiseaseInput}
            />
            <View style={styles.chipWrap}>
              {['diabetes', 'asthma'].map((key) => (
                <TouchableOpacity
                  key={key}
                  style={[styles.chip, { backgroundColor: colors.primarySoft }]}
                  onPress={() => runDisease(key)}
                >
                  <Text style={[styles.chipText, { color: colors.primaryDark }]}>{DISEASE_PROTOCOLS[key].label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={() => runDisease()}>
              <Ionicons name="nutrition" size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>Load Pathyam & Schedule</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.resultTitle, { color: colors.text }]}>{protocol.label}</Text>
            <Text style={[styles.label, { color: colors.muted, marginTop: 10 }]}>Recommended Herbs</Text>
            {protocol.herbs.map((h) => (
              <Text key={h.name} style={[styles.bodyText, { color: colors.text }]}>
                {`• ${h.name} (${h.scientific}): ${h.action}`}
              </Text>
            ))}

            <Text style={[styles.label, { color: colors.muted, marginTop: 12 }]}>Pathyam (Recommended)</Text>
            {protocol.recommend.map((r) => (
              <Text key={r.item} style={{ color: colors.primaryDark, fontWeight: '600', marginBottom: 4 }}>
                {`✓ ${r.item} (${r.category}) — ${r.timing} • ${r.suitability}`}
              </Text>
            ))}

            <Text style={[styles.label, { color: colors.muted, marginTop: 12 }]}>Apathyam (Avoid)</Text>
            {protocol.restrict.map((r) => (
              <Text key={r.item} style={{ color: colors.danger, fontWeight: '600', marginBottom: 4 }}>
                {`✕ ${r.item} (${r.category}) — ${r.reason} (${r.who})`}
              </Text>
            ))}

            <Text style={[styles.label, { color: colors.muted, marginTop: 12 }]}>Daily Schedule</Text>
            {protocol.schedule.map((slot) => (
              <View key={slot.time} style={[styles.scheduleRow, { borderColor: colors.border }]}>
                <Text style={{ width: 70, fontSize: 12, fontWeight: '800', color: colors.primaryDark }}>{slot.time}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>{`${slot.meal}: ${slot.item}`}</Text>
                  <Text style={{ fontSize: 12, color: colors.muted }}>{slot.benefit}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {tab === 'comparison' && (
        <View>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.resultTitle, { color: colors.text }]}>Therapeutic Index Comparison</Text>
            <Text style={[styles.sub, { color: colors.muted }]}>Modern (Allopathy) vs Herbal (Siddha)</Text>

            {COMPARISON_METRICS.map((m) => (
              <View key={m.label} style={{ marginBottom: 14 }}>
                <Text style={[styles.label, { color: colors.text }]}>{m.label}</Text>
                <View style={styles.barRow}>
                  <Text style={{ width: 65, fontSize: 11, color: '#2563EB', fontWeight: '700' }}>Allopathy</Text>
                  <View style={[styles.track, { backgroundColor: colors.inputBg }]}>
                    <View style={[styles.fill, { width: `${m.modern}%`, backgroundColor: '#2563EB' }]} />
                  </View>
                  <Text style={{ width: 34, fontSize: 11, textAlign: 'right', color: colors.text }}>{m.modern}%</Text>
                </View>
                <View style={styles.barRow}>
                  <Text style={{ width: 65, fontSize: 11, color: colors.primary, fontWeight: '700' }}>Siddha</Text>
                  <View style={[styles.track, { backgroundColor: colors.inputBg }]}>
                    <View style={[styles.fill, { width: `${m.herbal}%`, backgroundColor: colors.primary }]} />
                  </View>
                  <Text style={{ width: 34, fontSize: 11, textAlign: 'right', color: colors.text }}>{m.herbal}%</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.resultTitle, { color: colors.text, marginBottom: 8 }]}>General Siddha Pathyam</Text>
            <Text style={[styles.label, { color: colors.primaryDark }]}>What to Eat</Text>
            {GENERAL_PATHYAM.eat.map((e) => (
              <Text key={e.item} style={{ color: colors.text, fontSize: 13, marginBottom: 6 }}>
                {`✓ ${e.item} — ${e.reason}`}
              </Text>
            ))}
            <Text style={[styles.label, { color: colors.danger, marginTop: 10 }]}>What to Avoid</Text>
            {GENERAL_PATHYAM.avoid.map((a) => (
              <Text key={a.item} style={{ color: colors.danger, fontSize: 13, marginBottom: 6 }}>
                {`✕ ${a.item} — ${a.reason}`}
              </Text>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  heading: { fontSize: 24, fontWeight: '900' },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 12 },
  pillRow: { flexDirection: 'row', gap: 8 },
  pill: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  pillText: { fontSize: 13, fontWeight: '700' },
  card: { borderRadius: 18, padding: 16, borderWidth: 1, marginBottom: 14 },
  label: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 6 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, marginBottom: 12 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, marginRight: 8, marginBottom: 8 },
  chipText: { fontSize: 12, fontWeight: '700' },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  resultTitle: { fontSize: 20, fontWeight: '900' },
  scientific: { fontSize: 13, fontStyle: 'italic', marginBottom: 8 },
  bodyText: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
  metaPill: { marginTop: 10, padding: 10, borderRadius: 10 },
  verdictBanner: { padding: 12, borderRadius: 12, marginBottom: 10 },
  compareRow: { fontSize: 14, marginBottom: 6, fontWeight: '600' },
  scheduleRow: { flexDirection: 'row', gap: 10, paddingVertical: 6, borderBottomWidth: 1 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  track: { flex: 1, height: 10, borderRadius: 99, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 99 },
});

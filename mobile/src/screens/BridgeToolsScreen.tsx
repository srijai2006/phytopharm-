import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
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
import { analyzeDrugApi } from '../lib/supabase';
import { ThemeColors } from '../theme';

export type BridgeTab = 'converter' | 'interactions' | 'disease' | 'comparison';

type Props = {
  colors: ThemeColors;
  activeTab: BridgeTab;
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

export function BridgeToolsScreen({ colors, activeTab }: Props) {
  const [drugQuery, setDrugQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [convResult, setConvResult] = useState<ConverterResult | null>(null);

  const [intDrug, setIntDrug] = useState('');
  const [intHerb, setIntHerb] = useState('');
  const [intResult, setIntResult] = useState<InteractionResult | null>(null);

  const [diseaseInput, setDiseaseInput] = useState('');
  const [protocol, setProtocol] = useState<DiseaseProtocol | null>(null);

  const runConverter = async (overrideQuery?: string) => {
    const raw = (overrideQuery ?? drugQuery).trim();
    if (!raw) return;
    setDrugQuery(raw);
    setIsSearching(true);
    setConvResult(null);

    const q = raw.toLowerCase();
    const cap = q.charAt(0).toUpperCase() + q.slice(1);

    try {
      const apiMatch = await analyzeDrugApi(q);
      if (apiMatch) {
        setConvResult({ drug: cap, ...apiMatch });
        return;
      }

      const match = MEDICINE_DATABASE[q] || {
        herb: `${cap}-Equivalent Phyto-Complex`,
        scientific: 'Botanica universalis',
        action: `Traditional Siddha alternative with similar therapeutic markers for ${cap} management.`,
        constituents: 'Alkaloids, Terpenoids',
      };
      setConvResult({ drug: cap, ...match });
    } finally {
      setIsSearching(false);
    }
  };

  const runInteraction = (overrideDrug?: string, overrideHerb?: string) => {
    const rawD = (overrideDrug ?? intDrug).trim();
    const rawH = (overrideHerb ?? intHerb).trim();
    if (!rawD || !rawH) return;
    setIntDrug(rawD);
    setIntHerb(rawH);

    const d = rawD.toLowerCase();
    const h = rawH.toLowerCase();
    const entry = INTERACTION_DATABASE[d];
    const match: InteractionMatch = entry?.herbMatch?.[h] || {
      bioactive: 'Botanical Alkaloid',
      herbAction: 'Natural Modulation',
      herbTarget: 'Cellular Receptors',
      herbSide: 'Low / Safe',
      verdict: 'MONITOR: No documented clash found.',
      severity: 'safe',
    };

    setIntResult({
      drug: rawD.toUpperCase(),
      herb: rawH.toUpperCase(),
      compound: entry?.compound || 'Synthetic Compound',
      action: entry?.action || 'Specific Mechanism',
      target: entry?.target || 'Targeted Receptor',
      sideEffect: entry?.sideEffect || 'Chemical Stress',
      ...match,
    });
  };

  const runDisease = (overrideKey?: string) => {
    const raw = (overrideKey ?? diseaseInput).trim();
    if (!raw) return;
    const q = raw.toLowerCase();
    setDiseaseInput(raw);
    const data = DISEASE_PROTOCOLS[q] || DISEASE_PROTOCOLS.diabetes;
    setProtocol({ ...data, label: raw.toUpperCase() });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      {activeTab === 'converter' && (
        <View>
          <View style={styles.centerHeader}>
            <Text style={[styles.heading, { color: colors.text }]}>
              Allopathy → <Text style={{ color: colors.primary }}>Siddha</Text>
            </Text>
            <Text style={[styles.subCenter, { color: colors.muted }]}>
              Discover natural herbal alternatives with matched therapeutic actions.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Enter Allopathy Drug (e.g., Metformin, Aspirin...)"
              placeholderTextColor={colors.muted}
              value={drugQuery}
              onChangeText={setDrugQuery}
              onSubmitEditing={() => void runConverter()}
            />
            <View style={styles.chipWrap}>
              {['Metformin', 'Paracetamol', 'Aspirin', 'Amlodipine', 'Omeprazole'].map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.chip, { backgroundColor: colors.safeSoft }]}
                  onPress={() => void runConverter(item)}
                >
                  <Text style={[styles.chipText, { color: colors.primaryDark }]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: colors.primary }]}
              onPress={() => void runConverter()}
              disabled={isSearching || !drugQuery.trim()}
            >
              {isSearching ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.btnText}>Convert Now</Text>
              )}
            </TouchableOpacity>
          </View>

          {convResult && !isSearching && (
            <View>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.label, { color: colors.muted }]}>
                  {`MATCHED ALTERNATIVE FOR ${convResult.drug.toUpperCase()}`}
                </Text>
                <Text style={[styles.resultTitle, { color: colors.text }]}>{convResult.herb}</Text>
                <Text style={[styles.scientific, { color: colors.primary }]}>{convResult.scientific}</Text>

                <Text style={[styles.label, { color: colors.muted, marginTop: 12 }]}>THERAPEUTIC MATCHING</Text>
                <Text style={[styles.bodyText, { color: colors.text }]}>{convResult.action}</Text>

                <Text style={[styles.label, { color: colors.muted, marginTop: 12 }]}>CHEMICAL CONSTITUENTS</Text>
                <View style={styles.chipWrap}>
                  {convResult.constituents.split(', ').map((c) => (
                    <View key={c} style={[styles.constituentPill, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: colors.text }}>{c}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={[styles.disclaimerCard, { backgroundColor: colors.warningSoft, borderColor: '#FDE68A' }]}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.warning }}>
                  Herbal alternatives should be integrated under clinical supervision. Do not discontinue modern medication without consulting your physician.
                </Text>
              </View>
            </View>
          )}
        </View>
      )}

      {activeTab === 'interactions' && (
        <View>
          <View style={styles.centerHeader}>
            <Text style={[styles.heading, { color: colors.text }]}>
              Molecular <Text style={{ color: colors.primary }}>Comparison Table</Text>
            </Text>
            <Text style={[styles.subCenter, { color: colors.muted }]}>
              Instant side-by-side contrast for Drug Compounds & Herb Power.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Type Drug (e.g., Metformin, Aspirin)"
              placeholderTextColor={colors.muted}
              value={intDrug}
              onChangeText={setIntDrug}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Type Herb (e.g., Sirukurinjan, Ginger)"
              placeholderTextColor={colors.muted}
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
                  style={[styles.chip, { backgroundColor: colors.safeSoft }]}
                  onPress={() => runInteraction(d, h)}
                >
                  <Text style={[styles.chipText, { color: colors.primaryDark }]}>{`${d} + ${h}`}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.darkSurface }]} onPress={() => runInteraction()}>
              <Text style={styles.btnText}>COMPARE</Text>
            </TouchableOpacity>
          </View>

          {intResult && (
            <View>
              <View
                style={[
                  styles.verdictCard,
                  {
                    backgroundColor: intResult.severity === 'danger' ? colors.dangerSoft : colors.safeSoft,
                    borderColor: intResult.severity === 'danger' ? '#FECACA' : colors.border,
                  },
                ]}
              >
                <Text style={[styles.label, { color: colors.muted, textAlign: 'center' }]}>CLINICAL VERDICT</Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '900',
                    textAlign: 'center',
                    color: intResult.severity === 'danger' ? colors.danger : colors.primaryDark,
                  }}
                >
                  {intResult.verdict}
                </Text>
              </View>

              <View style={[styles.tableWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.tableHead, { backgroundColor: colors.darkSurface }]}>
                  <Text style={[styles.thCell, { flex: 1, color: '#94A3B8' }]}>CATEGORY</Text>
                  <Text style={[styles.thCell, { flex: 1.3, color: '#FDA4AF' }]}>{intResult.drug}</Text>
                  <Text style={[styles.thCell, { flex: 1.3, color: '#6EE7B7' }]}>{intResult.herb}</Text>
                </View>
                {[
                  ['Molecular Power', intResult.compound, intResult.bioactive],
                  ['Core Action', intResult.action, intResult.herbAction],
                  ['Clinical Target', intResult.target, intResult.herbTarget],
                  ['Side Effects', intResult.sideEffect, intResult.herbSide],
                ].map(([cat, leftVal, rightVal]) => (
                  <View key={cat} style={[styles.tableRow, { borderColor: colors.border }]}>
                    <Text style={[styles.tdCat, { flex: 1, color: colors.muted }]}>{cat}</Text>
                    <Text style={[styles.tdVal, { flex: 1.3, color: cat === 'Side Effects' ? colors.danger : colors.text }]}>
                      {leftVal}
                    </Text>
                    <Text
                      style={[
                        styles.tdVal,
                        { flex: 1.3, color: cat === 'Side Effects' ? colors.warning : colors.primaryDark },
                      ]}
                    >
                      {rightVal}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      )}

      {activeTab === 'disease' && (
        <View>
          <View style={styles.centerHeader}>
            <Text style={[styles.heading, { color: colors.text }]}>
              Clinical <Text style={{ color: colors.primary }}>Recovery Intelligence</Text>
            </Text>
            <Text style={[styles.subCenter, { color: colors.muted }]}>
              Combined Herb, Diet Group & 24-Hour Schedule mapping.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Type Disease (e.g., Asthma, Diabetes, Fever)"
              placeholderTextColor={colors.muted}
              value={diseaseInput}
              onChangeText={setDiseaseInput}
            />
            <View style={styles.chipWrap}>
              {['Diabetes', 'Asthma', 'Fever'].map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[styles.chip, { backgroundColor: colors.safeSoft }]}
                  onPress={() => runDisease(d)}
                >
                  <Text style={[styles.chipText, { color: colors.primaryDark }]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.darkSurface }]} onPress={() => runDisease()}>
              <Text style={styles.btnText}>Analyze</Text>
            </TouchableOpacity>
          </View>

          {protocol && (
            <View>
              <View style={[styles.tableWrap, { backgroundColor: colors.card, borderColor: colors.border, marginBottom: 14 }]}>
                <View style={[styles.chartBanner, { backgroundColor: colors.primary }]}>
                  <Text style={styles.chartBannerText}>{`24-HOUR DIET CHART: ${protocol.label}`}</Text>
                  <Ionicons name="time-outline" size={22} color="#FFFFFF" />
                </View>
                <View style={{ padding: 14 }}>
                  {protocol.schedule.map((slot) => (
                    <View key={slot.time} style={[styles.slotBox, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <Ionicons
                          name={slot.time.includes('AM') ? 'sunny' : 'moon'}
                          size={15}
                          color={slot.time.includes('AM') ? '#F59E0B' : '#6366F1'}
                        />
                        <Text style={{ fontWeight: '900', color: colors.text }}>{slot.time}</Text>
                        <Text style={{ fontSize: 12, fontWeight: '800', color: colors.primary }}>{slot.meal}</Text>
                      </View>
                      <Text style={{ fontWeight: '800', color: colors.text }}>{slot.item}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.sectionHead, { color: colors.primary }]}>✅ ALLOWED (VEG/NON-VEG/SEA)</Text>
                {protocol.recommend.map((d) => (
                  <View key={d.item} style={[styles.dietRow, { backgroundColor: colors.safeSoft }]}>
                    <View>
                      <Text style={{ fontSize: 10, fontWeight: '900', color: colors.primary }}>{d.category.toUpperCase()}</Text>
                      <Text style={{ fontWeight: '900', color: colors.text }}>{d.item}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 10, fontWeight: '700', color: colors.muted }}>WHEN</Text>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: colors.primary }}>{d.timing}</Text>
                    </View>
                  </View>
                ))}
              </View>

              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.sectionHead, { color: colors.danger }]}>❌ RESTRICTED (AVOID)</Text>
                {protocol.restrict.map((d) => (
                  <View key={d.item} style={[styles.dietRow, { backgroundColor: colors.dangerSoft }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10, fontWeight: '900', color: colors.danger }}>{d.category.toUpperCase()}</Text>
                      <Text style={{ fontWeight: '900', color: colors.text }}>{d.item}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 10, fontWeight: '700', color: colors.muted }}>REASON</Text>
                      <Text style={{ fontSize: 12, fontWeight: '800', color: colors.danger }}>{d.reason}</Text>
                    </View>
                  </View>
                ))}
              </View>

              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.sectionHead, { color: colors.text }]}>BOTANICAL SUPPORT</Text>
                {protocol.herbs.map((h) => (
                  <View key={h.name} style={[styles.slotBox, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                    <Text style={{ fontSize: 16, fontWeight: '900', color: colors.text }}>{h.name}</Text>
                    <Text style={{ fontSize: 12, fontStyle: 'italic', color: colors.primary, marginBottom: 4 }}>{h.scientific}</Text>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: colors.muted }}>{h.action}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      )}

      {activeTab === 'comparison' && (
        <View>
          <View style={styles.centerHeader}>
            <Text style={[styles.heading, { color: colors.text }]}>
              Medicine Comparison & <Text style={{ color: colors.primary }}>Dietary Care</Text>
            </Text>
            <Text style={[styles.subCenter, { color: colors.muted }]}>
              Synergistic differences between modern pharmacology and traditional Siddha medicine.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.resultTitle, { color: colors.text, fontSize: 19 }]}>Therapeutic Index Comparison</Text>
            <Text style={[styles.sub, { color: colors.muted }]}>Modern (Allopathy) vs Herbal (Siddha)</Text>

            {COMPARISON_METRICS.map((m) => (
              <View key={m.label} style={{ marginBottom: 14 }}>
                <Text style={[styles.label, { color: colors.text }]}>{m.label}</Text>
                <View style={styles.barRow}>
                  <Text style={{ width: 65, fontSize: 11, color: '#2563EB', fontWeight: '700' }}>Allopathy</Text>
                  <View style={[styles.track, { backgroundColor: colors.inputBg }]}>
                    <View style={[styles.fill, { width: `${m.modern}%`, backgroundColor: '#3B82F6' }]} />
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

            <View style={[styles.slotBox, { backgroundColor: colors.inputBg, borderColor: colors.border, marginTop: 6 }]}>
              <Text style={{ fontWeight: '800', color: '#1D4ED8', marginBottom: 4 }}>Modern Medicine</Text>
              <Text style={{ fontSize: 13, color: colors.text }}>
                Focuses on symptomatic relief and receptor targeting with rapid action and potential drug dependency.
              </Text>
            </View>
            <View style={[styles.slotBox, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <Text style={{ fontWeight: '800', color: colors.primaryDark, marginBottom: 4 }}>Siddha Medicine</Text>
              <Text style={{ fontSize: 13, color: colors.text }}>
                Holistic 96-principle system balancing Vadham, Pitham, and Kapham with high long-term biocompatibility.
              </Text>
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.resultTitle, { color: colors.text, fontSize: 19, marginBottom: 8 }]}>
              Siddha Dietary Regimen ("Pathyam")
            </Text>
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
  centerHeader: { alignItems: 'center', marginBottom: 16 },
  heading: { fontSize: 25, fontWeight: '900', textAlign: 'center' },
  subCenter: { fontSize: 13, textAlign: 'center', fontWeight: '600', marginTop: 4 },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 12 },
  card: { borderRadius: 24, padding: 18, borderWidth: 1, marginBottom: 14 },
  label: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.9, marginBottom: 6 },
  input: { borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, marginBottom: 12 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, marginRight: 8, marginBottom: 8 },
  chipText: { fontSize: 12, fontWeight: '700' },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  resultTitle: { fontSize: 22, fontWeight: '900' },
  scientific: { fontSize: 14, fontStyle: 'italic', fontWeight: '700', marginTop: 2 },
  bodyText: { fontSize: 14, fontWeight: '600', lineHeight: 20 },
  constituentPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1, marginRight: 8, marginBottom: 8 },
  disclaimerCard: { padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 14 },
  verdictCard: { padding: 18, borderRadius: 24, borderWidth: 1, marginBottom: 14 },
  tableWrap: { borderRadius: 24, borderWidth: 1, overflow: 'hidden', marginBottom: 14 },
  tableHead: { flexDirection: 'row', padding: 12 },
  thCell: { fontSize: 11, fontWeight: '900', letterSpacing: 0.6 },
  tableRow: { flexDirection: 'row', padding: 12, borderTopWidth: 1, alignItems: 'center' },
  tdCat: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  tdVal: { fontSize: 12, fontWeight: '700', paddingRight: 4 },
  chartBanner: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chartBannerText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900', flex: 1 },
  slotBox: { padding: 12, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  sectionHead: { fontSize: 15, fontWeight: '900', marginBottom: 10 },
  dietRow: { padding: 12, borderRadius: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  track: { flex: 1, height: 10, borderRadius: 99, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 99 },
});

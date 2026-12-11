import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  buildDynamicHerbEntry,
  buildSiddhaAssistantReply,
  HERB_DATABASE,
  HerbEntry,
  RESEARCH_TOPICS,
} from '../data/siddhaData';
import { searchHerbsApi } from '../lib/supabase';
import { ThemeColors } from '../theme';

export type HerbsTab = 'herbs' | 'assistant' | 'research';

type Props = {
  colors: ThemeColors;
  initialTab?: HerbsTab;
};

type ChatItem = {
  id: string;
  role: 'user' | 'ai';
  text: string;
};

export function HerbsExplorerScreen({ colors, initialTab = 'herbs' }: Props) {
  const [mode, setMode] = useState<HerbsTab>(initialTab);

  useEffect(() => {
    setMode(initialTab);
  }, [initialTab]);

  const [herbs, setHerbs] = useState<HerbEntry[]>(HERB_DATABASE);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<HerbEntry>(HERB_DATABASE[0]);

  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 'welcome',
      role: 'ai',
      text: 'Hello! I am your PhytoPharm AI Assistant. Ask me about Siddha herbs (Tulsi, Turmeric, Ashwagandha, Neem, Keezhanelli), drug alternatives (Metformin, Aspirin, Paracetamol), or Siddha Mukkutram principles.',
    },
  ]);

  const filtered = herbs.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.scientific.toLowerCase().includes(search.toLowerCase()) ||
      h.compounds.some((c) => c.toLowerCase().includes(search.toLowerCase()))
  );

  const handleGlobalAnalyze = () => {
    if (!search.trim()) return;
    const generated = buildDynamicHerbEntry(search);
    setHerbs((prev) => [generated, ...prev]);
    setSelected(generated);
  };

  const sendQuestion = async (preset?: string) => {
    const q = (preset ?? prompt).trim();
    if (!q) return;
    const userId = `u-${Date.now()}`;
    setMessages((prev) => [...prev, { id: userId, role: 'user', text: q }]);
    if (!preset) setPrompt('');

    let reply = buildSiddhaAssistantReply(q);
    if (!preset) {
      const token = q.split(/\s+/)[0].replace(/[^A-Za-z0-9-]/g, '');
      const liveMatch = await searchHerbsApi(token);
      if (liveMatch) {
        reply += `\n\n${liveMatch}`;
      }
    }
    setMessages((prev) => [...prev, { id: `a-${Date.now() + 1}`, role: 'ai', text: reply }]);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Text style={[styles.heading, { color: colors.text }]}>Phyto DB, AI & Research</Text>
      <Text style={[styles.sub, { color: colors.muted }]}>
        Phytochemical archives, Siddha AI assistant, and research insights.
      </Text>

      <View style={styles.pillRow}>
        {(
          [
            ['herbs', `Herbs (${herbs.length})`],
            ['assistant', 'AI Assistant'],
            ['research', 'Research'],
          ] as [HerbsTab, string][]
        ).map(([k, lbl]) => (
          <TouchableOpacity
            key={k}
            style={[styles.pill, { backgroundColor: mode === k ? colors.primaryDark : colors.inputBg }]}
            onPress={() => setMode(k)}
          >
            <Text style={[styles.pillText, { color: mode === k ? '#FFFFFF' : colors.muted }]}>{lbl}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {mode === 'herbs' && (
        <View>
          <TextInput
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
            placeholder="Search herb or type any plant to analyze..."
            placeholderTextColor={colors.muted}
            value={search}
            onChangeText={setSearch}
          />
          {filtered.length === 0 && search.trim().length > 0 && (
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: colors.primary, marginBottom: 12 }]}
              onPress={handleGlobalAnalyze}
            >
              <Ionicons name="sparkles" size={16} color="#FFFFFF" />
              <Text style={styles.btnText}>{`Analyze "${search.trim()}" Phytochemicals`}</Text>
            </TouchableOpacity>
          )}
          <View style={styles.chipWrap}>
            {filtered.map((herb) => {
              const active = selected.id === herb.id;
              return (
                <TouchableOpacity
                  key={herb.id}
                  style={[
                    styles.chip,
                    { backgroundColor: active ? colors.primaryDark : colors.primarySoft },
                  ]}
                  onPress={() => setSelected(herb)}
                >
                  <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.primaryDark }]}>
                    {herb.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text }]}>{selected.name}</Text>
            <Text style={[styles.scientific, { color: colors.primaryDark }]}>{selected.scientific}</Text>
            <Text style={[styles.body, { color: colors.text }]}>{selected.description}</Text>

            <View style={[styles.formulaBox, { backgroundColor: colors.inputBg }]}>
              <Text style={[styles.label, { color: colors.muted }]}>Primary Marker Compound</Text>
              <Text style={[styles.formulaText, { color: colors.text }]}>
                {`${selected.structureName} (${selected.structureFormula})`}
              </Text>
            </View>

            <Text style={[styles.label, { color: colors.muted, marginTop: 10 }]}>Active Phytochemicals</Text>
            <Text style={[styles.body, { color: colors.text }]}>{selected.compounds.join(' • ')}</Text>

            <Text style={[styles.label, { color: colors.muted, marginTop: 10 }]}>
              {`Pathyam Guidance (${selected.timing})`}
            </Text>
            {selected.recommend.map((item) => (
              <Text key={item} style={{ color: colors.primaryDark, fontWeight: '600', marginBottom: 3 }}>
                {`✓ ${item}`}
              </Text>
            ))}
            {selected.avoid.map((item) => (
              <Text key={item} style={{ color: colors.danger, fontWeight: '600', marginBottom: 3 }}>
                {`✕ Avoid: ${item}`}
              </Text>
            ))}
          </View>
        </View>
      )}

      {mode === 'assistant' && (
        <View>
          <View style={styles.chipWrap}>
            {[
              ['Cold & Cough Herbs', 'Can you suggest herbal treatments for common cold and cough?'],
              ['Siddha Principles', 'Can you explain the basic principles of Siddha medicine and mukkutram?'],
              ['Ashwagandha Benefits', 'What are the therapeutic benefits of Ashwagandha?'],
            ].map(([label, q]) => (
              <TouchableOpacity
                key={label}
                style={[styles.chip, { backgroundColor: colors.primarySoft }]}
                onPress={() => void sendQuestion(q)}
              >
                <Text style={[styles.chipText, { color: colors.primaryDark }]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.card,
                {
                  backgroundColor: msg.role === 'user' ? colors.primarySoft : colors.card,
                  borderColor: msg.role === 'user' ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={[styles.label, { color: colors.muted }]}>
                {msg.role === 'user' ? 'You' : 'Siddha AI'}
              </Text>
              <Text style={[styles.body, { color: colors.text }]}>{msg.text}</Text>
            </View>
          ))}

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder="Ask about an herb, drug, or Mukkutram..."
              placeholderTextColor={colors.muted}
              value={prompt}
              onChangeText={setPrompt}
              multiline
            />
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={() => void sendQuestion()}>
              <Ionicons name="send" size={16} color="#FFFFFF" />
              <Text style={styles.btnText}>Ask Siddha Engine</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {mode === 'research' && (
        <View>
          {RESEARCH_TOPICS.map((item) => (
            <View
              key={item.title}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={[styles.title, { fontSize: 17, color: colors.text, marginBottom: 6 }]}>
                {item.title}
              </Text>
              <Text style={[styles.body, { color: colors.muted }]}>{item.detail}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  heading: { fontSize: 24, fontWeight: '900' },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 14 },
  pillRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  pill: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  pillText: { fontSize: 13, fontWeight: '700' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, marginRight: 8, marginBottom: 8 },
  chipText: { fontSize: 12, fontWeight: '700' },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, marginBottom: 12 },
  btn: { borderRadius: 14, paddingVertical: 13, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  btnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  card: { borderRadius: 18, padding: 16, borderWidth: 1, marginBottom: 14 },
  label: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 6 },
  title: { fontSize: 20, fontWeight: '900' },
  scientific: { fontSize: 13, fontStyle: 'italic', marginBottom: 8 },
  body: { fontSize: 14, lineHeight: 20 },
  formulaBox: { marginTop: 12, padding: 12, borderRadius: 12 },
  formulaText: { fontSize: 15, fontWeight: '800' },
});

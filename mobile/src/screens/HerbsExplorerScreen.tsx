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
  activeTab: HerbsTab;
};

type ChatItem = {
  id: string;
  role: 'user' | 'ai';
  text: string;
};

export function HerbsExplorerScreen({ colors, activeTab }: Props) {
  const [herbs, setHerbs] = useState<HerbEntry[]>(HERB_DATABASE);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<HerbEntry>(HERB_DATABASE[0]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [prompt, setPrompt] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 'welcome',
      role: 'ai',
      text: 'Hello! I am your PhytoPharm AI Assistant. Ask me about Siddha herbs (Tulsi, Turmeric, Ashwagandha, Neem), allopathic drug alternatives (Metformin, Aspirin, Paracetamol), or health conditions.',
    },
  ]);

  const filtered = herbs.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.scientific.toLowerCase().includes(search.toLowerCase()) ||
      h.compounds.some((c) => c.toLowerCase().includes(search.toLowerCase()))
  );

  const handleGlobalExtract = () => {
    if (!search.trim()) return;
    setIsGenerating(true);
    const q = search.trim();
    setTimeout(() => {
      const generated = buildDynamicHerbEntry(q);
      setHerbs((prev) => [generated, ...prev]);
      setSelected(generated);
      setSearch('');
      setIsGenerating(false);
    }, 400);
  };

  const sendQuestion = async (preset?: string) => {
    const q = (preset ?? prompt).trim();
    if (!q) return;
    const userId = `u-${Date.now()}`;
    setMessages((prev) => [...prev, { id: userId, role: 'user', text: q }]);
    if (!preset) setPrompt('');
    setIsTyping(true);

    try {
      let reply = buildSiddhaAssistantReply(q);
      if (!preset) {
        const token = q.split(/\s+/)[0].replace(/[^A-Za-z0-9-]/g, '');
        const liveMatch = await searchHerbsApi(token);
        if (liveMatch) {
          reply += `\n\n${liveMatch}`;
        }
      }
      setMessages((prev) => [...prev, { id: `a-${Date.now() + 1}`, role: 'ai', text: reply }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      {activeTab === 'herbs' && (
        <View>
          <View style={[styles.headerBorder, { borderColor: colors.border }]}>
            <Text style={[styles.heading, { color: colors.text }]}>
              Phyto <Text style={{ color: colors.primary }}>Database</Text>
            </Text>
            <Text style={[styles.tinyCaps, { color: colors.muted }]}>
              BOTANICAL INTELLIGENCE & DIETARY PATHYAM
            </Text>
          </View>

          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
            placeholder="Search herb..."
            placeholderTextColor={colors.muted}
            value={search}
            onChangeText={setSearch}
          />

          {filtered.length === 0 ? (
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.border, marginBottom: 14 }]}
              onPress={handleGlobalExtract}
              disabled={isGenerating}
            >
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 12, letterSpacing: 0.8 }}>
                {isGenerating ? 'SYNCING...' : 'GLOBAL EXTRACT'}
              </Text>
            </TouchableOpacity>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              <View style={styles.herbTabs}>
                {filtered.map((herb) => {
                  const active = selected.id === herb.id;
                  return (
                    <TouchableOpacity
                      key={herb.id}
                      style={[
                        styles.herbItem,
                        {
                          backgroundColor: active ? colors.primary : colors.card,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => setSelected(herb)}
                    >
                      <Text style={{ fontWeight: '800', fontSize: 13, color: active ? '#FFFFFF' : colors.text }}>
                        {herb.name}
                      </Text>
                      <Text style={{ fontSize: 10, color: active ? '#D8F4E6' : colors.muted }}>
                        {herb.scientific}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          )}

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>{selected.name}</Text>
                <Text style={[styles.scientific, { color: colors.primary }]}>{selected.scientific}</Text>
              </View>
              <View style={[styles.flaskBox, { backgroundColor: colors.safeSoft }]}>
                <Ionicons name="flask-outline" size={22} color={colors.primary} />
              </View>
            </View>

            <Text style={[styles.label, { color: colors.muted }]}>MOLECULAR MARKERS</Text>
            <View style={styles.chipWrap}>
              {selected.compounds.map((c) => (
                <View key={c} style={[styles.tag, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: colors.text }}>{c}</Text>
                </View>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.muted, marginTop: 8 }]}>PROPERTIES</Text>
            <View style={styles.chipWrap}>
              {selected.properties.map((p) => (
                <View key={p} style={[styles.tag, { backgroundColor: colors.primarySoft, borderColor: colors.border }]}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: colors.primaryDark }}>{p}</Text>
                </View>
              ))}
            </View>

            <View style={[styles.structCard, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <Text style={[styles.label, { color: colors.muted }]}>{`STRUCTURE: ${selected.structureName}`}</Text>
              <View style={[styles.hexBadge, { borderColor: colors.text }]}>
                <Ionicons name="aperture-outline" size={38} color={colors.primary} />
              </View>
              <View style={[styles.formulaPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={{ fontWeight: '900', fontSize: 13, color: colors.text }}>{selected.structureFormula}</Text>
              </View>
            </View>

            <Text style={[styles.sectionHead, { color: colors.text }]}>Dietary Pathyam (Herb Protocol)</Text>
            <View style={[styles.dietCard, { backgroundColor: colors.safeSoft, borderColor: colors.border }]}>
              <Text style={{ fontWeight: '800', color: colors.primaryDark, marginBottom: 6 }}>✓ Recommended with Herb</Text>
              {selected.recommend.map((r) => (
                <Text key={r} style={{ color: colors.text, fontSize: 12, fontWeight: '700', marginBottom: 4 }}>
                  {`• ${r}`}
                </Text>
              ))}
            </View>

            <View style={[styles.dietCard, { backgroundColor: colors.dangerSoft, borderColor: '#FECACA' }]}>
              <Text style={{ fontWeight: '800', color: colors.danger, marginBottom: 6 }}>✕ Avoid with Herb</Text>
              {selected.avoid.map((a) => (
                <Text key={a} style={{ color: colors.danger, fontSize: 12, fontWeight: '700', marginBottom: 4 }}>
                  {`• ${a}`}
                </Text>
              ))}
            </View>

            <View style={[styles.timingCard, { backgroundColor: colors.darkSurface }]}>
              <View style={[styles.timingIcon, { backgroundColor: colors.primary }]}>
                <Ionicons name="flash" size={18} color="#FFFFFF" />
              </View>
              <View>
                <Text style={{ fontSize: 10, fontWeight: '800', color: '#94A3B8' }}>OPTIMAL TIMING</Text>
                <Text style={{ fontSize: 14, fontWeight: '800', color: '#FFFFFF' }}>{selected.timing}</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {activeTab === 'assistant' && (
        <View>
          <View style={styles.assistantHeader}>
            <View style={[styles.botAvatar, { backgroundColor: colors.primary }]}>
              <Ionicons name="hardware-chip-outline" size={22} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.heading, { color: colors.text, fontSize: 22 }]}>AI Herbal Assistant</Text>
              <Text style={{ fontSize: 12, color: colors.muted }}>
                Ask anything about Siddha medicine, diseases, or botanical treatments.
              </Text>
            </View>
          </View>

          <View style={styles.chipWrap}>
            {[
              ['Herbal Treatments for Diseases', 'Can you suggest herbal treatments for common cold and cough?'],
              ['Siddha Medicine Explanation', 'Can you explain the basic principles of Siddha medicine?'],
              ['Herb Benefits', 'What are the therapeutic benefits of Ashwagandha?'],
            ].map(([label, q]) => (
              <TouchableOpacity
                key={label}
                style={[styles.quickOpt, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => void sendQuestion(q)}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.primaryDark }}>{label}</Text>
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
                {msg.role === 'user' ? 'You' : 'PhytoPharm AI'}
              </Text>
              <Text style={{ fontSize: 14, lineHeight: 20, color: colors.text }}>{msg.text}</Text>
            </View>
          ))}

          {isTyping && <ActivityIndicator color={colors.primary} style={{ marginBottom: 12 }} />}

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
              <Text style={styles.btnText}>Send Question</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {activeTab === 'research' && (
        <View>
          <Text style={[styles.heading, { color: colors.text, marginBottom: 12 }]}>Research Insights</Text>
          {RESEARCH_TOPICS.map((item) => (
            <View
              key={item.title}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={[styles.title, { fontSize: 17, color: colors.text, marginBottom: 6 }]}>
                {item.title}
              </Text>
              <Text style={{ fontSize: 13, lineHeight: 19, color: colors.muted }}>{item.detail}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  headerBorder: { paddingBottom: 12, borderBottomWidth: 1, marginBottom: 14 },
  heading: { fontSize: 25, fontWeight: '900' },
  tinyCaps: { fontSize: 10, fontWeight: '700', letterSpacing: 1, marginTop: 4 },
  input: { borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, marginBottom: 12 },
  herbTabs: { flexDirection: 'row', gap: 8 },
  herbItem: { paddingHorizontal: 14, paddingVertical: 11, borderRadius: 16, borderWidth: 1 },
  card: { borderRadius: 24, padding: 18, borderWidth: 1, marginBottom: 14 },
  title: { fontSize: 22, fontWeight: '900' },
  scientific: { fontSize: 14, fontStyle: 'italic', marginTop: 2 },
  flaskBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  tag: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, marginRight: 6, marginBottom: 6 },
  structCard: { padding: 16, borderRadius: 18, borderWidth: 1, alignItems: 'center', marginVertical: 12 },
  hexBadge: { width: 68, height: 68, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  formulaPill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  sectionHead: { fontSize: 16, fontWeight: '900', marginBottom: 10 },
  dietCard: { padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 10 },
  timingCard: { padding: 14, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  timingIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  assistantHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  botAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  quickOpt: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, marginRight: 8, marginBottom: 8 },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  btnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});

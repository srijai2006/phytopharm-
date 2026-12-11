import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { buildSiddhaAssistantReply, HERB_DATABASE, HerbEntry } from '../data/siddhaData';
import { COLORS, sharedStyles } from '../theme';

type ChatItem = {
  id: string;
  role: 'user' | 'ai';
  text: string;
};

export function HerbsExplorerScreen() {
  const [mode, setMode] = useState<'herbs' | 'assistant'>('herbs');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<HerbEntry>(HERB_DATABASE[0]);

  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 'welcome',
      role: 'ai',
      text: 'Ask about Metformin alternatives, respiratory herbs (Adathodai/Tulsi), turmeric interactions, or Siddha pathyam diet guidelines.',
    },
  ]);

  const filtered = HERB_DATABASE.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.scientific.toLowerCase().includes(search.toLowerCase()) ||
      h.compounds.some((c) => c.toLowerCase().includes(search.toLowerCase()))
  );

  const sendQuestion = (preset?: string) => {
    const q = (preset ?? prompt).trim();
    if (!q) return;
    const reply = buildSiddhaAssistantReply(q);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: q },
      { id: `a-${Date.now() + 1}`, role: 'ai', text: reply },
    ]);
    if (!preset) setPrompt('');
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Herbs & AI Assistant</Text>
      <Text style={styles.subheading}>
        Phytochemical directory, molecular markers, and interactive Siddha assistant.
      </Text>

      <View style={styles.pillRow}>
        <TouchableOpacity
          style={[styles.pill, mode === 'herbs' && styles.pillActive]}
          onPress={() => setMode('herbs')}
        >
          <Text style={[styles.pillText, mode === 'herbs' && styles.pillTextActive]}>
            Herb Database ({HERB_DATABASE.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.pill, mode === 'assistant' && styles.pillActive]}
          onPress={() => setMode('assistant')}
        >
          <Text style={[styles.pillText, mode === 'assistant' && styles.pillTextActive]}>
            AI Assistant
          </Text>
        </TouchableOpacity>
      </View>

      {mode === 'herbs' ? (
        <View>
          <TextInput
            style={sharedStyles.input}
            placeholder="Search herb, botanical name, or compound (e.g. Curcumin)"
            value={search}
            onChangeText={setSearch}
          />
          <View style={styles.chipWrap}>
            {filtered.map((herb) => {
              const active = selected.id === herb.id;
              return (
                <TouchableOpacity
                  key={herb.id}
                  style={[
                    sharedStyles.chip,
                    active && { backgroundColor: COLORS.primaryDark },
                  ]}
                  onPress={() => setSelected(herb)}
                >
                  <Text style={[sharedStyles.chipText, active && { color: '#FFFFFF' }]}>
                    {herb.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={sharedStyles.card}>
            <Text style={styles.title}>{selected.name}</Text>
            <Text style={styles.scientific}>{selected.scientific}</Text>
            <Text style={styles.body}>{selected.description}</Text>

            <View style={styles.formulaBox}>
              <Text style={sharedStyles.label}>Primary Marker Compound</Text>
              <Text style={styles.formulaText}>{`${selected.structureName} (${selected.structureFormula})`}</Text>
            </View>

            <Text style={[sharedStyles.label, { marginTop: 10 }]}>Active Phytochemicals</Text>
            <Text style={styles.body}>{selected.compounds.join(' • ')}</Text>

            <Text style={[sharedStyles.label, { marginTop: 10 }]}>Pathyam Guidance ({selected.timing})</Text>
            {selected.recommend.map((item) => (
              <Text key={item} style={{ color: COLORS.primaryDark, fontWeight: '600', marginBottom: 3 }}>
                {`✓ ${item}`}
              </Text>
            ))}
            {selected.avoid.map((item) => (
              <Text key={item} style={{ color: COLORS.danger, fontWeight: '600', marginBottom: 3 }}>
                {`✕ Avoid: ${item}`}
              </Text>
            ))}
          </View>
        </View>
      ) : (
        <View>
          <View style={styles.chipWrap}>
            {['Metformin herb bridge', 'Fever & Nilavembu', 'Aspirin + Ginger safety'].map((q) => (
              <TouchableOpacity key={q} style={sharedStyles.chip} onPress={() => sendQuestion(q)}>
                <Text style={sharedStyles.chipText}>{q}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                sharedStyles.card,
                msg.role === 'user'
                  ? { backgroundColor: COLORS.primarySoft, borderColor: '#A7F3D0' }
                  : { backgroundColor: '#FFFFFF' },
              ]}
            >
              <Text style={sharedStyles.label}>{msg.role === 'user' ? 'You' : 'Siddha AI'}</Text>
              <Text style={styles.body}>{msg.text}</Text>
            </View>
          ))}

          <View style={sharedStyles.card}>
            <TextInput
              style={sharedStyles.input}
              placeholder="Ask about an herb or drug..."
              value={prompt}
              onChangeText={setPrompt}
              multiline
            />
            <TouchableOpacity style={sharedStyles.primaryBtn} onPress={() => sendQuestion()}>
              <Ionicons name="send" size={16} color="#FFFFFF" />
              <Text style={sharedStyles.primaryBtnText}>Ask Siddha Engine</Text>
            </TouchableOpacity>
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
  pill: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: '#E2E8F0', alignItems: 'center' },
  pillActive: { backgroundColor: COLORS.primaryDark },
  pillText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  pillTextActive: { color: '#FFFFFF' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  title: { fontSize: 20, fontWeight: '900', color: COLORS.text },
  scientific: { fontSize: 13, fontStyle: 'italic', color: COLORS.primaryDark, marginBottom: 8 },
  body: { fontSize: 14, color: COLORS.text, lineHeight: 20 },
  formulaBox: { marginTop: 12, backgroundColor: '#F1F5F9', padding: 12, borderRadius: 12 },
  formulaText: { fontSize: 15, fontWeight: '800', color: COLORS.text },
});

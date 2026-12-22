import React, { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, shared } from '../theme';

const prompts = ['Recommend a drink', 'Show menu', 'Opening hours'];
const initialMessages = [{ id: 'welcome', text: 'Hi! Tell me what you like and I’ll compare menu options by category and price. You can ask in English or Burmese.', guest: false }];
const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL
  || (Platform.OS === 'web' && typeof window !== 'undefined'
    ? `http://${window.location.hostname}:8000`
    : 'http://10.0.2.2:8000');

export default function ChatScreen() {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function send(value) {
    const text = value.trim();
    if (!text || loading) return;

    const history = [
      ...messages.filter(message => message.id !== 'welcome').map(message => ({
        role: message.guest ? 'user' : 'assistant',
        content: message.text,
      })),
      { role: 'user', content: text },
    ].slice(-12);
    setMessages(items => [...items, { id: `user-${Date.now()}`, text, guest: true }]);
    setDraft('');
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || 'Could not get an AI reply.');
      setMessages(items => [...items, { id: `assistant-${Date.now()}`, text: result.reply, guest: false }]);
    } catch (err) {
      setError(err.message || 'Could not connect to the AI assistant. Check that the API is running.');
    } finally {
      setLoading(false);
    }
  }

  const listMessages = loading
    ? [...messages, { id: 'thinking', text: 'Thinking…', guest: false }]
    : messages;

  return (
    <KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={shared.title}>Menu chat</Text>
        <Text style={shared.body}>Orion Mini · Restaurant menu analysis and recommendations</Text>
      </View>
      <FlatList
        data={[...listMessages].reverse()}
        inverted
        keyboardShouldPersistTaps="handled"
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.messages}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.guest && styles.guest]}>
            <Text style={[styles.message, item.guest && styles.guestText, item.id === 'thinking' && styles.thinking]}>{item.text}</Text>
          </View>
        )}
      />
      <View style={styles.composer}>
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <View style={styles.prompts}>
          {prompts.map(prompt => (
            <Pressable
              accessibilityRole="button"
              key={prompt}
              disabled={loading}
              style={[styles.prompt, loading && styles.disabled]}
              onPress={() => send(prompt)}
            >
              <Text style={styles.promptText}>{prompt}</Text>
            </Pressable>
          ))}
        </View>
        <View style={shared.row}>
          <TextInput
            accessibilityLabel="Message"
            placeholder="Write a message"
            placeholderTextColor={colors.muted}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={() => send(draft)}
            returnKeyType="send"
            editable={!loading}
            style={[shared.input, styles.field]}
          />
          <Pressable
            accessibilityRole="button"
            disabled={!draft.trim() || loading}
            onPress={() => send(draft)}
            style={[shared.primary, (!draft.trim() || loading) && styles.disabled]}
          >
            <Text style={shared.primaryText}>{loading ? 'Thinking…' : 'Send'}</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, width: '100%', maxWidth: 730, alignSelf: 'center' },
  heading: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8, gap: 4 },
  messages: { padding: 20, gap: 9 },
  bubble: {
    alignSelf: 'flex-start', maxWidth: '85%', backgroundColor: colors.paper, borderRadius: 13,
    borderWidth: 1, borderColor: colors.line, padding: 13,
  },
  guest: { alignSelf: 'flex-end', backgroundColor: colors.forest, borderColor: colors.forest },
  message: { fontSize: 15, lineHeight: 22, color: colors.ink },
  guestText: { color: colors.paper },
  thinking: { color: colors.muted, fontStyle: 'italic' },
  composer: { paddingHorizontal: 20, paddingVertical: 12, gap: 9 },
  prompts: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  prompt: { backgroundColor: colors.soft, borderRadius: 15, paddingVertical: 7, paddingHorizontal: 9 },
  promptText: { color: colors.forest, fontSize: 12, fontWeight: '600' },
  field: { flex: 1 },
  disabled: { opacity: 0.6 },
  error: { color: '#9b3e31', fontSize: 13 },
});

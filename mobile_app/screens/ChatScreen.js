import React, { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, shared } from '../theme';

const prompts = ['Recommend a drink', 'Show menu', 'Opening hours'];
const initialMessages = [{ id: 0, text: 'Ask about the sample menu, recommendations, or opening hours.', guest: false }];

function replyTo(message) {
  const query = message.toLowerCase();
  if (['hi', 'hello', 'morning', 'good morning'].includes(query)) return 'Hello! How can I help you?';
  if (query.includes('show menu')) return 'Tap Menu to browse the sample dishes and prices.';
  if (query.includes('connect with admin')) return 'This demo cannot connect you with restaurant staff.';
  if (query.includes('open')) return 'Sample hours are 9 AM to 9 PM daily. ဆိုင်ဖွင့်ချိန် မနက် ၉ နာရီမှ ည ၉ နာရီအထိ။';
  if (['recommend', 'like', 'love', 'give me'].some(word => query.includes(word))) {
    if (query.includes('drink')) return 'Try Strawberry Juice or Orange Juice from the drinks menu.';
    if (query.includes('food')) return 'Try Ohn No Khao Swe (အုန်းနို့ခေါက်ဆွဲ) or Mohinga (မုန့်ဟင်းခါး).';
    return 'Try pizza and strawberry juice from the sample menu.';
  }
  return 'Try asking for a recommendation or about the sample menu.';
}

export default function ChatScreen() {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState('');

  function send(value) {
    const text = value.trim();
    if (!text) return;
    setMessages(items => [
      ...items,
      { id: items.length, text, guest: true },
      { id: items.length + 1, text: replyTo(text), guest: false },
    ]);
    setDraft('');
  }

  return (
    <KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={shared.title}>Menu chat</Text>
        <Text style={shared.body}>Scripted demo · Sample restaurant information</Text>
      </View>
      <FlatList
        data={[...messages].reverse()}
        inverted
        keyboardShouldPersistTaps="handled"
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.messages}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.guest && styles.guest]}>
            <Text style={[styles.message, item.guest && styles.guestText]}>{item.text}</Text>
          </View>
        )}
      />
      <View style={styles.composer}>
        <View style={styles.prompts}>
          {prompts.map(prompt => (
            <Pressable accessibilityRole="button" key={prompt} style={styles.prompt} onPress={() => send(prompt)}>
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
            style={[shared.input, styles.field]}
          />
          <Pressable
            accessibilityRole="button"
            disabled={!draft.trim()}
            onPress={() => send(draft)}
            style={[shared.primary, !draft.trim() && styles.disabled]}
          >
            <Text style={shared.primaryText}>Send</Text>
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
  composer: { paddingHorizontal: 20, paddingVertical: 12, gap: 9 },
  prompts: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  prompt: { backgroundColor: colors.soft, borderRadius: 15, paddingVertical: 7, paddingHorizontal: 9 },
  promptText: { color: colors.forest, fontSize: 12, fontWeight: '600' },
  field: { flex: 1 },
  disabled: { opacity: 0.6 },
});

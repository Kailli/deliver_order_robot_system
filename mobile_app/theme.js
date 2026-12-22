import { Platform, StyleSheet } from 'react-native';

export const colors = {
  canvas: '#F6F3E9',
  paper: '#FFFDF7',
  forest: '#1B3729',
  deep: '#14291F',
  ink: '#202B23',
  muted: '#536259',
  line: '#DDD5C4',
  gold: '#E8C380',
  soft: '#ECE7D8',
};

export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
export const money = amount => `${amount.toLocaleString('en-US')} MMK`;

export const shared = StyleSheet.create({
  page: { padding: 20, gap: 16 },
  title: { color: colors.ink, fontFamily: serif, fontSize: 34, lineHeight: 41 },
  body: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  input: {
    backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1, borderRadius: 12,
    minHeight: 46, color: colors.ink, paddingHorizontal: 13, paddingVertical: 9, fontSize: 15,
  },
  primary: {
    minHeight: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center',
    backgroundColor: colors.forest, paddingHorizontal: 15, paddingVertical: 10,
  },
  primaryText: { color: colors.paper, fontSize: 15, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});

import { Platform, StyleSheet } from 'react-native';

export const colors = {
  canvas: '#F4EEE5',
  paper: '#FFFCF7',
  forest: '#563827',
  deep: '#2B1D17',
  ink: '#2C211B',
  muted: '#77665A',
  line: '#E5D7C8',
  gold: '#E4B875',
  soft: '#EFE3D2',
  terracotta: '#A95F3E',
};

export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
export const money = amount => `${amount.toLocaleString('en-US')} MMK`;

export const shared = StyleSheet.create({
  page: { padding: 20, gap: 18 },
  title: { color: colors.ink, fontFamily: serif, fontSize: 34, lineHeight: 41 },
  body: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  input: {
    backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1, borderRadius: 12,
    minHeight: 46, color: colors.ink, paddingHorizontal: 13, paddingVertical: 9, fontSize: 15,
  },
  primary: {
    minHeight: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center',
    backgroundColor: colors.forest, paddingHorizontal: 17, paddingVertical: 10,
  },
  primaryText: { color: colors.paper, fontSize: 15, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});

import React from 'react';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, serif, shared } from '../theme';

const tables = ['T1', 'T2', 'T3', 'T4'];

export default function TableSelectionScreen({ table, onSelectTable }) {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.hero}>
        <ImageBackground
          source={require('./images/tea_leaf.jpg')}
          style={styles.heroPhoto}
          imageStyle={styles.heroImage}
        >
          <View style={styles.photoTint} />
        </ImageBackground>
        <View style={styles.heroText}>
          <Text style={styles.eyebrow}>A LITTLE TASTE OF MYANMAR</Text>
          <Text accessibilityRole="header" style={styles.title}>Choose your table</Text>
          <Text style={styles.description}>Settle in, explore the menu, and find something you’ll love.</Text>
        </View>
        <View pointerEvents="none" style={styles.heroSeal}>
          <Ionicons name="sparkles-outline" size={21} color={colors.gold} />
        </View>
      </View>

      <View style={styles.grid}>
        {tables.map(value => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={`Table ${value}`}
            accessibilityState={{ selected: table === value }}
            onPress={() => onSelectTable(value)}
            style={({ pressed }) => [styles.card, table === value && styles.active, pressed && styles.pressed]}
          >
            <View style={[styles.icon, table === value && styles.iconActive]}>
              <Ionicons name="restaurant-outline" size={21} color={table === value ? colors.paper : colors.forest} />
            </View>
            <View style={styles.cardCopy}>
              <Text style={styles.table}>{value}</Text>
              <Text style={styles.cardCaption}>Your table</Text>
            </View>
            <View style={styles.arrow}>
              <Ionicons name="arrow-forward" size={18} color={table === value ? colors.paper : colors.terracotta} />
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { ...shared.page, width: '100%', maxWidth: 920, alignSelf: 'center', paddingTop: 25, paddingBottom: 28 },
  hero: {
    minHeight: 226, flexDirection: 'row', borderRadius: 22, overflow: 'hidden',
    backgroundColor: colors.deep, position: 'relative',
  },
  heroPhoto: { width: '39%', minHeight: 226, backgroundColor: colors.terracotta },
  heroImage: { opacity: 0.86 },
  photoTint: { flex: 1, backgroundColor: '#3B241A33' },
  heroText: { flex: 1, justifyContent: 'center', paddingHorizontal: 25, paddingVertical: 22, paddingRight: 48 },
  eyebrow: { color: colors.gold, fontSize: 10, fontWeight: '800', letterSpacing: 2.1, marginBottom: 9 },
  title: { color: colors.paper, fontFamily: serif, fontSize: 34, lineHeight: 40 },
  description: { color: '#E8D8C7', fontSize: 14, lineHeight: 21, marginTop: 8, maxWidth: 400 },
  heroSeal: {
    position: 'absolute', right: 17, top: 17, width: 35, height: 35, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF12',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 13 },
  card: {
    width: '48.7%', minHeight: 94, paddingHorizontal: 15, paddingVertical: 13, gap: 12,
    alignItems: 'center', flexDirection: 'row', backgroundColor: colors.paper,
    borderRadius: 16, borderWidth: 1, borderColor: colors.line,
    shadowColor: '#4D3021', shadowOpacity: 0.055, shadowRadius: 9, shadowOffset: { width: 0, height: 4 },
  },
  active: { borderColor: colors.forest, backgroundColor: colors.forest },
  pressed: { opacity: 0.88, transform: [{ scale: 0.985 }] },
  icon: { width: 44, height: 44, backgroundColor: colors.soft, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  iconActive: { backgroundColor: '#FFFFFF20' },
  cardCopy: { flex: 1, gap: 2 },
  table: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  cardCaption: { color: colors.muted, fontSize: 11, letterSpacing: 0.25 },
  arrow: { width: 31, height: 31, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.soft },
});

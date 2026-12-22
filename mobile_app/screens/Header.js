import React, { useContext } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { CartContext } from './CartContext';
import { colors } from '../theme';

const pages = [
  { label: 'Tables', icon: 'grid-outline' },
  { label: 'Menu', icon: 'restaurant-outline' },
  { label: 'Cart', icon: 'basket-outline' },
  { label: 'Chat', icon: 'chatbubble-outline' },
];

export default function Header({ active, navigate }) {
  const { cartItems } = useContext(CartContext);
  const count = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <View style={styles.bar}>
      {pages.map(({ label, icon }) => {
        const selected = active === label;
        const foreground = selected ? colors.forest : colors.muted;
        return (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={label === 'Cart' && count ? `Cart, ${count} items` : label}
            onPress={() => navigate(label)}
            style={[styles.tab, selected && styles.selected]}
          >
            <Ionicons name={icon} size={21} color={foreground} />
            <Text style={[styles.label, { color: foreground }]}>
              {label === 'Cart' && count ? `Cart (${count})` : label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row', justifyContent: 'space-around', backgroundColor: colors.paper,
    borderTopWidth: 1, borderTopColor: colors.line, paddingVertical: 6, paddingHorizontal: 12,
  },
  tab: { flex: 1, maxWidth: 145, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 3, borderRadius: 12 },
  selected: { backgroundColor: colors.soft },
  label: { fontSize: 12, fontWeight: '600' },
});

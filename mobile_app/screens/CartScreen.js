import React, { useContext } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CartContext } from './CartContext';
import { colors, money, shared } from '../theme';

export default function CartScreen({ navigate }) {
  const { cartItems, setCartItems } = useContext(CartContext);
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  function changeQuantity(id, change) {
    setCartItems(items => items
      .map(item => item.id === id ? { ...item, quantity: item.quantity + change } : item)
      .filter(item => item.quantity > 0));
  }

  function changeNote(id, note) {
    setCartItems(items => items.map(item => item.id === id ? { ...item, note } : item));
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={shared.page}
      data={cartItems}
      keyExtractor={item => item.id}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={<Text accessibilityRole="header" style={shared.title}>Your cart</Text>}
      ListEmptyComponent={<Text style={shared.body}>Your cart is empty.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={shared.row}>
            <Image source={item.image} style={styles.image} />
            <View style={styles.details}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>{money(item.price * item.quantity)}</Text>
            </View>
          </View>
          <View style={shared.row}>
            <Pressable accessibilityLabel={`Remove one ${item.name}`} onPress={() => changeQuantity(item.id, -1)} style={styles.step}>
              <Text style={styles.price}>−</Text>
            </Pressable>
            <Text style={styles.price}>{item.quantity}</Text>
            <Pressable accessibilityLabel={`Add one ${item.name}`} onPress={() => changeQuantity(item.id, 1)} style={styles.step}>
              <Text style={styles.price}>+</Text>
            </Pressable>
          </View>
          <TextInput
            accessibilityLabel={`Note for ${item.name}`}
            style={shared.input}
            value={item.note}
            onChangeText={note => changeNote(item.id, note)}
            placeholder="Add a note (optional)"
            placeholderTextColor={colors.muted}
          />
        </View>
      )}
      ListFooterComponent={
        <View style={styles.footer}>
          {cartItems.length > 0 && (
            <View style={styles.card}>
              <View style={styles.total}>
                <Text style={styles.name}>Subtotal</Text>
                <Text style={styles.price}>{money(total)}</Text>
              </View>
              <Text style={shared.body}>Demo cart. Checkout opens after the ordering API is connected.</Text>
            </View>
          )}
          <Pressable accessibilityRole="button" style={shared.primary} onPress={() => navigate('Menu')}>
            <Text style={shared.primaryText}>Browse menu</Text>
          </Pressable>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, width: '100%', maxWidth: 700, alignSelf: 'center' },
  card: { backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1, borderRadius: 14, padding: 14, gap: 12 },
  image: { width: 62, height: 62, borderRadius: 9 },
  details: { flex: 1, gap: 4 },
  name: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  price: { color: colors.forest, fontSize: 15, fontWeight: '700' },
  step: { paddingVertical: 7, paddingHorizontal: 13, backgroundColor: colors.soft, borderRadius: 9 },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  footer: { gap: 10 },
});

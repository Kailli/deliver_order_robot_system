import React, { useContext, useState } from 'react';
import { FlatList, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { CartContext } from './CartContext';
import { colors, money, serif, shared } from '../theme';

const images = {
  mohinga: require('./images/mohinga.jpg'),
  shanNoodles: require('./images/nan_noodles.jpg'),
  teaLeafSalad: require('./images/tea_leaf.jpg'),
  nanGyiThoke: require('./images/nan_gyi.jpg'),
  ohnNoKhaoSwe: require('./images/ohn_noodle.jpg'),
  burger: require('./images/burger.jpg'),
  pizza: require('./images/pizza.jpg'),
  friedPotato: require('./images/potato.jpg'),
  chocolateCake: require('./images/chocolate.jpg'),
  strawberryCake: require('./images/strawberry_cake.jpg'),
  coffee: require('./images/coffee.jpg'),
  milkTea: require('./images/tea.jpg'),
  strawberryJuice: require('./images/strawberry.jpg'),
  orangeJuice: require('./images/orange.jpg'),
  water: require('./images/water.jpg'),
};

const categories = ['All', 'Burmese Foods', 'Snacks', 'Drink'];

const menuItems = [
  { id: '1', name: 'Mohinga (မုန့်ဟင်းခါး)', category: 'Burmese Foods', price: 3000, image: images.mohinga },
  { id: '2', name: 'Shan Noodles (ရှမ်းခေါက်ဆွဲ)', category: 'Burmese Foods', price: 3500, image: images.shanNoodles },
  { id: '3', name: 'Tea Leaf Salad (လက်ဖက်သုတ်)', category: 'Burmese Foods', price: 3000, image: images.teaLeafSalad },
  { id: '4', name: 'Nan Gyi Thoke (နန်းကြီးသုတ်)', category: 'Burmese Foods', price: 4000, image: images.nanGyiThoke },
  { id: '5', name: 'Ohn No Khao Swe (အုန်းနို့ခေါက်ဆွဲ)', category: 'Burmese Foods', price: 3500, image: images.ohnNoKhaoSwe },
  { id: '6', name: 'Burger (ဘာဂါ)', category: 'Snacks', price: 6000, image: images.burger },
  { id: '7', name: 'Pizza (ပီဇာ)', category: 'Snacks', price: 5000, image: images.pizza },
  { id: '8', name: 'Fried Potato (အာလူးချောင်းကြော်)', category: 'Snacks', price: 3000, image: images.friedPotato },
  { id: '9', name: 'Chocolate Cake (ချောကလက်ကိတ်)', category: 'Snacks', price: 3500, image: images.chocolateCake },
  { id: '10', name: 'Strawberry Cake (စတော်ဘယ်ရီကိတ်)', category: 'Snacks', price: 3500, image: images.strawberryCake },
  { id: '11', name: 'Coffee (ကော်ဖီ)', category: 'Drink', price: 3000, image: images.coffee },
  { id: '12', name: 'Milk Tea (လက်ဖက်ရည်)', category: 'Drink', price: 4000, image: images.milkTea },
  { id: '13', name: 'Strawberry Juice (စတော်ဘယ်ရီဖျော်ရည်)', category: 'Drink', price: 3000, image: images.strawberryJuice },
  { id: '14', name: 'Orange Juice (လိမ္မော်ဖျော်ရည်)', category: 'Drink', price: 3000, image: images.orangeJuice },
  { id: '15', name: 'Water (ရေ)', category: 'Drink', price: 3000, image: images.water },
];

export default function MenuScreen() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);
  const { cartItems, addToCart } = useContext(CartContext);
  const { width } = useWindowDimensions();
  const columns = width >= 760 ? 3 : width >= 340 ? 2 : 1;
  const search = query.trim().toLowerCase();
  const filtered = menuItems.filter(item =>
    (category === 'All' || item.category === category) && item.name.toLowerCase().includes(search),
  );

  function openItem(item) {
    setQuantity(1);
    setNote('');
    setSelected(item);
  }

  function addItem() {
    if (!selected) return;
    addToCart(selected, note.trim(), quantity);
    setSelected(null);
  }

  return (
    <View style={styles.shell}>
      <FlatList
        key={columns}
        numColumns={columns}
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={shared.page}
        columnWrapperStyle={columns > 1 ? styles.columns : undefined}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.menuHeader}>
            <Text accessibilityRole="header" style={shared.title}>Explore the menu</Text>
            <Text style={shared.body}>Sample menu · Prices in MMK</Text>
            <TextInput
              accessibilityLabel="Search dishes"
              placeholder="Search dishes"
              placeholderTextColor={colors.muted}
              style={shared.input}
              value={query}
              onChangeText={setQuery}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
              {categories.map(value => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: value === category }}
                  onPress={() => setCategory(value)}
                  style={[styles.category, value === category && styles.categoryActive]}
                >
                  <Text style={[styles.categoryText, value === category && styles.categoryTextActive]}>{value}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={<Text style={shared.body}>No dishes match your search.</Text>}
        renderItem={({ item }) => {
          const count = cartItems.find(entry => entry.id === item.id)?.quantity;
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => openItem(item)}
              style={[styles.card, columns > 1 && { width: columns === 3 ? '32%' : '48.5%' }]}
            >
              <Image source={item.image} style={styles.image} />
              <View style={styles.cardBody}>
                <Text style={styles.name}>{item.name}</Text>
                <View style={styles.cardFooter}>
                  <Text style={styles.price}>{money(item.price)}</Text>
                  <Text style={styles.addIcon}>{count || '+'}</Text>
                </View>
              </View>
            </Pressable>
          );
        }}
      />

      {selected && (
        <Modal transparent animationType="fade" onRequestClose={() => setSelected(null)}>
          <View style={styles.overlay}>
            <View style={styles.sheet} accessibilityViewIsModal>
              <Image source={selected.image} style={styles.preview} />
              <Pressable accessibilityLabel="Close dish details" style={styles.close} onPress={() => setSelected(null)}>
                <Ionicons name="close" size={24} color={colors.ink} />
              </Pressable>
              <View style={styles.sheetBody}>
                <Text accessibilityRole="header" style={styles.dishTitle}>{selected.name}</Text>
                <Text style={styles.price}>{money(selected.price)}</Text>
                <TextInput
                  accessibilityLabel="Order note"
                  placeholder="Add a note (optional)"
                  placeholderTextColor={colors.muted}
                  value={note}
                  onChangeText={setNote}
                  style={shared.input}
                />
                <View style={shared.row}>
                  <Pressable accessibilityLabel="Decrease quantity" style={styles.step} onPress={() => setQuantity(value => Math.max(1, value - 1))}>
                    <Text style={styles.price}>−</Text>
                  </Pressable>
                  <Text style={styles.price}>{quantity}</Text>
                  <Pressable accessibilityLabel="Increase quantity" style={styles.step} onPress={() => setQuantity(value => value + 1)}>
                    <Text style={styles.price}>+</Text>
                  </Pressable>
                </View>
                <Pressable accessibilityRole="button" onPress={addItem} style={shared.primary}>
                  <Text style={shared.primaryText}>Add to cart · {money(selected.price * quantity)}</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, width: '100%', maxWidth: 1000, alignSelf: 'center' },
  menuHeader: { gap: 10 },
  categories: { gap: 7, paddingVertical: 3 },
  category: { borderRadius: 18, borderWidth: 1, borderColor: colors.line, paddingVertical: 8, paddingHorizontal: 13 },
  categoryActive: { borderColor: colors.forest, backgroundColor: colors.forest },
  categoryText: { color: colors.ink, fontSize: 13, fontWeight: '600' },
  categoryTextActive: { color: colors.paper },
  columns: { justifyContent: 'space-between' },
  card: {
    backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line,
    borderRadius: 16, overflow: 'hidden', shadowColor: '#4D3021', shadowOpacity: 0.06,
    shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
  },
  image: { width: '100%', height: 138 },
  cardBody: { padding: 12, gap: 9, flex: 1, justifyContent: 'space-between' },
  name: { color: colors.ink, fontSize: 14, fontWeight: '700', lineHeight: 20 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  price: { color: colors.forest, fontWeight: '700', fontSize: 14 },
  addIcon: { overflow: 'hidden', textAlign: 'center', minWidth: 28, borderRadius: 14, padding: 4, backgroundColor: colors.soft, color: colors.forest },
  overlay: { flex: 1, backgroundColor: '#281A14C7', alignItems: 'center', justifyContent: 'center', padding: 14 },
  sheet: { backgroundColor: colors.paper, borderRadius: 20, overflow: 'hidden', width: '100%', maxWidth: 430 },
  preview: { width: '100%', height: 145 },
  close: { position: 'absolute', top: 10, right: 10, backgroundColor: colors.paper, borderRadius: 20, padding: 7 },
  sheetBody: { padding: 18, gap: 10 },
  dishTitle: { color: colors.ink, fontFamily: serif, fontSize: 24 },
  step: { paddingVertical: 7, paddingHorizontal: 13, backgroundColor: colors.soft, borderRadius: 9, alignItems: 'center' },
});

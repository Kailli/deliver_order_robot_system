import React, { useState } from 'react';
import { Platform, SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { CartProvider } from './screens/CartContext';
import CartScreen from './screens/CartScreen';
import ChatScreen from './screens/ChatScreen';
import Header from './screens/Header';
import MenuScreen from './screens/MenuScreen';
import TableSelectionScreen from './screens/TableSelectionScreen';
import { colors, serif } from './theme';

export default function App() {
  const [screen, setScreen] = useState('Tables');
  const [table, setTable] = useState(null);

  function selectTable(value) {
    setTable(value);
    setScreen('Menu');
  }

  let content;
  switch (screen) {
    case 'Menu':
      content = <MenuScreen />;
      break;
    case 'Cart':
      content = <CartScreen navigate={setScreen} />;
      break;
    case 'Chat':
      content = <ChatScreen />;
      break;
    default:
      content = <TableSelectionScreen table={table} onSelectTable={selectTable} />;
  }

  return (
    <CartProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={colors.deep} />
        <View style={styles.banner}>
          <View style={styles.brandRow}>
            <View style={styles.mark}><Text style={styles.markText}>O</Text></View>
            <Text style={styles.brand}>Orion</Text>
          </View>
          <Text style={styles.table}>{table ? `Demo table ${table}` : 'Restaurant demo'}</Text>
        </View>
        <View style={styles.content}>{content}</View>
        <Header active={screen} navigate={setScreen} />
      </SafeAreaView>
    </CartProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1, backgroundColor: colors.deep,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  banner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 12,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: {
    width: 35, height: 35, borderWidth: 1, borderColor: colors.gold,
    borderRadius: 18, justifyContent: 'center', alignItems: 'center',
  },
  markText: { color: colors.gold, fontFamily: serif, fontSize: 20 },
  brand: { color: colors.paper, fontFamily: serif, fontSize: 26 },
  table: { color: colors.gold, fontSize: 13, fontWeight: '600' },
  content: { flex: 1, backgroundColor: colors.canvas },
});

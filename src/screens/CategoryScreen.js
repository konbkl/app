import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store';
import { theme } from '../theme';
import { BrandTile, Header } from '../ui';

export default function CategoryScreen({ route, navigation }) {
  const { services } = useApp();
  const { categoryId, title } = route.params;
  const list = services.filter((s) => s.category === categoryId);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Header title={t(title)} onBack={() => navigation.goBack()} />
      <FlatList
        data={list}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
        ListEmptyComponent={<Text style={styles.empty}>{t('No services in this category yet.')}</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('Product', { serviceId: item.id })}>
            <BrandTile service={item} size={56} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.tag} numberOfLines={2}>{item.tagline}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.price}>₹{item.dealPrice}</Text>
                {item.originalPrice ? <Text style={styles.old}>₹{item.originalPrice}</Text> : null}
                <Text style={styles.dur}>/ {item.duration}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.muted} />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 16, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: theme.border },
  name: { color: theme.text, fontWeight: '700', fontSize: 15 },
  tag: { color: theme.muted, fontSize: 12, marginTop: 2 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  price: { color: theme.accent, fontWeight: '800' },
  old: { color: theme.muted, textDecorationLine: 'line-through', marginLeft: 6, fontSize: 12 },
  dur: { color: theme.muted, marginLeft: 6, fontSize: 12 },
  empty: { color: theme.muted, textAlign: 'center', marginTop: 40 }
});

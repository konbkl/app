import { t } from '../i18n';
import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store';
import { theme } from '../theme';
import { CATEGORIES } from '../config';
import { BrandTile, GradientCard } from '../ui';

export default function CategoriesScreen({ navigation }) {
  const { services } = useApp();
  const [q, setQ] = useState('');

  const counts = useMemo(() => {
    const m = {};
    services.forEach((s) => { m[s.category] = (m[s.category] || 0) + 1; });
    return m;
  }, [services]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return null;
    return services.filter((s) => (s.name + ' ' + (s.tagline || '')).toLowerCase().includes(term));
  }, [q, services]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('Categories')}</Text>
      </View>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={theme.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder={t('Search subscriptions, apps...')}
          placeholderTextColor={theme.muted}
          value={q}
          onChangeText={setQ}
        />
      </View>

      {results ? (
        <FlatList
          data={results}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
          ListEmptyComponent={<Text style={styles.empty}>{t('No services found.')}</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('Product', { serviceId: item.id })}>
              <BrandTile service={item} size={56} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.rowTitle} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.rowSub} numberOfLines={1}>₹{item.dealPrice} · {item.duration}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.muted} />
            </TouchableOpacity>
          )}
        />
      ) : (
        <FlatList
          data={[{ id: 'all', name: 'All Services', desc: 'Browse all subscriptions', icon: 'grid-outline', color: theme.primary, count: services.length }, ...CATEGORIES.map((c) => ({ ...c, count: counts[c.id] || 0 }))]}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
          ListHeaderComponent={
            <GradientCard colors={['#1F4E8C', '#163C6E']} style={{ marginBottom: 16 }}>
              <Text style={styles.promoTitle}>Premium Subscriptions{'\n'}at Unbeatable Prices</Text>
              <Text style={styles.promoSub}>{t('Choose your favourite service')}</Text>
            </GradientCard>
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.catRow} onPress={() => navigation.navigate('Category', { categoryId: item.id, title: item.name })}>
              <View style={[styles.catIcon, { backgroundColor: item.color }]}>
                <Ionicons name={item.icon} size={24} color="#fff" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.rowTitle}>{t(item.name)}</Text>
                <Text style={styles.rowSub}>{t(item.desc) || (item.count + ' ' + t('services'))}</Text>
              </View>
              <Text style={styles.count}>{item.count}</Text>
              <Ionicons name="chevron-forward" size={20} color={theme.muted} />
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },
  header: { paddingHorizontal: 16, paddingVertical: 12 },
  title: { color: theme.text, fontSize: 20, fontWeight: '800' },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, marginHorizontal: 16, borderRadius: 14, paddingHorizontal: 12, borderWidth: 1, borderColor: theme.border },
  searchInput: { flex: 1, color: theme.text, paddingVertical: 12, paddingHorizontal: 8 },
  promoTitle: { color: '#fff', fontSize: 18, fontWeight: '900' },
  promoSub: { color: '#D6E2F2', marginTop: 6 },
  catRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: theme.border },
  catIcon: { width: 58, height: 58, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 16, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: theme.border },
  rowTitle: { color: theme.text, fontWeight: '700', fontSize: 17 },
  rowSub: { color: theme.muted, fontSize: 12, marginTop: 2 },
  count: { color: theme.muted, marginRight: 6 },
  empty: { color: theme.muted, textAlign: 'center', marginTop: 40 }
});

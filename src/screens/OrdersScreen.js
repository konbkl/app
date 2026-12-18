import { t } from '../i18n';
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store';
import { theme } from '../theme';
import { api } from '../api';
import { BrandTile, Button, formatINR } from '../ui';

export default function OrdersScreen({ navigation }) {
  const { user } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!user || !user.email) return;
    setLoading(true);
    try {
      const res = await api.getOrders(user.email);
      setOrders(Array.isArray(res && res.orders) ? res.orders : []);
    } catch (e) {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={styles.title}>{t('My Orders')}</Text>
        <View style={styles.center}>
          <Ionicons name="bag-handle-outline" size={56} color={theme.muted} />
          <Text style={styles.muted}>{t('Log in to see your orders')}</Text>
          <Button title={t('Log in')} onPress={() => navigation.navigate('Profile')} style={{ marginTop: 16 }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>{t('My Orders')}</Text>
      <FlatList
        data={orders}
        keyExtractor={(o, i) => String(o.id || i)}
        contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={theme.accent} />}
        ListEmptyComponent={!loading ? <View style={styles.center}><Ionicons name="receipt-outline" size={48} color={theme.muted} /><Text style={styles.muted}>Abhi koi order nahi hai</Text></View> : null}
        renderItem={({ item }) => {
          const status = item.orderStatus || 'Processing';
          const color = status === 'Delivered' ? theme.success : theme.accent;
          return (
            <View style={styles.card}>
              <BrandTile service={{ shortCode: item.shortCode, brandColor: item.brandColor, name: item.serviceName }} size={44} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.name} numberOfLines={1}>{item.serviceName}</Text>
                <Text style={styles.sub}>{item.id} · {item.duration || ''}</Text>
                <Text style={styles.sub}>{item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN') : ''}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.amount}>{formatINR(item.finalAmount)}</Text>
                <View style={[styles.status, { backgroundColor: color + '22' }]}>
                  <Text style={[styles.statusText, { color }]}>{status}</Text>
                </View>
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },
  title: { color: theme.text, fontSize: 20, fontWeight: '800', paddingHorizontal: 16, paddingVertical: 12 },
  center: { alignItems: 'center', marginTop: 60 },
  muted: { color: theme.muted, marginTop: 10 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 16, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: theme.border },
  name: { color: theme.text, fontWeight: '700' },
  sub: { color: theme.muted, fontSize: 11, marginTop: 2 },
  amount: { color: theme.text, fontWeight: '800' },
  status: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginTop: 6 },
  statusText: { fontSize: 11, fontWeight: '700' }
});

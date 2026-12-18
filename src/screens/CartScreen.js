import { t } from '../i18n';
import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store';
import { theme } from '../theme';
import { Header, Button, BrandTile, formatINR } from '../ui';
import { api } from '../api';
import { runPayment } from '../payment';

export default function CartScreen({ navigation }) {
  const { cart, removeFromCart, clearCart, cartTotal, user, refreshUser } = useApp();
  const [name, setName] = useState(user ? user.name || '' : '');
  const [phone, setPhone] = useState(user ? user.phone || '' : '');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  const pay = async () => {
    if (!cart.length) return;
    if (!phone || phone.replace(/\D/g, '').length < 10) {
      Alert.alert(t('Phone number'), t('A 10-digit mobile number is required.'));
      return;
    }
    const email = user && user.email ? user.email : '';
    if (!email) {
      Alert.alert(t('Log in'), t('Please log in first to track orders.'), [
        { text: t('Cancel'), style: 'cancel' },
        { text: t('Login'), onPress: () => navigation.navigate('Tabs', { screen: t('Profile') }) }
      ]);
      return;
    }

    setBusy(true);
    setStatus('Opening payment page...');
    const orderId = 'AVG-' + Date.now().toString().slice(-6);
    try {
      const result = await runPayment({
        amount: cartTotal,
        name: name || email.split('@')[0],
        phone: phone.replace(/\D/g, '').slice(-10),
        remark: cart.map((i) => i.service.shortCode).join(','),
        orderId
      });

      if (!result) {
        Alert.alert(t('Payment not confirmed'), t('If money was deducted, send this order ID to WhatsApp support: ') + orderId);
        return;
      }

      setStatus(t('Saving your order...'));
      const now = new Date().toISOString();
      for (const item of cart) {
        const s = item.service;
        const order = {
          id: 'ORD-' + Math.floor(10000 + Math.random() * 90000),
          transactionId: result.utr || result.gatewayOrderId,
          userId: user.id || null,
          serviceId: s.id,
          serviceName: s.name,
          shortCode: s.shortCode,
          brandColor: s.brandColor,
          duration: s.duration,
          quantity: item.quantity || 1,
          unitPrice: s.dealPrice,
          finalAmount: s.dealPrice * (item.quantity || 1),
          paymentMethod: 'UPI',
          utr: result.utr || null,
          gatewayOrderId: result.gatewayOrderId,
          verified: true,
          paymentStatus: 'Paid',
          orderStatus: 'Processing',
          createdAt: now,
          customer: { name: name || user.name, email, phone: phone.replace(/\D/g, '').slice(-10) }
        };

        // Instant delivery for services supplied through the reseller
        if (s.silvexProductId) {
          try {
            setStatus(t('Delivering your product...'));
            const d = await api.fulfil({ productId: s.silvexProductId, qty: item.quantity || 1, customerEmail: email, customerPhone: order.customer.phone });
            if (d && (d.ok || d.status === 'Completed')) {
              order.orderStatus = 'Delivered';
              order.delivered = d.delivered || d.order?.delivered || null;
            }
          } catch (e) {}
        }

        try { await api.saveOrder(order); } catch (e) {}
      }

      clearCart();
      refreshUser();
      Alert.alert(t('Order placed!'), t('Your order will appear in My Orders.'), [
        { text: t('OK'), onPress: () => navigation.navigate('Tabs', { screen: t('My Orders') }) }
      ]);
    } catch (e) {
      Alert.alert(t('Payment error'), e.message || t('Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
      setStatus('');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Header title={t('Cart')} onBack={() => navigation.goBack()} />
      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={56} color={theme.muted} />
          <Text style={styles.emptyText}>Cart khali hai</Text>
          <Button title={t('Browse subscriptions')} onPress={() => navigation.navigate('Tabs', { screen: 'Categories' })} style={{ marginTop: 16 }} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {cart.map((item) => (
            <View key={item.service.id} style={styles.item}>
              <BrandTile service={item.service} size={48} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.itemName} numberOfLines={1}>{item.service.name}</Text>
                <Text style={styles.itemSub}>{item.service.duration}</Text>
              </View>
              <Text style={styles.itemPrice}>{formatINR(item.service.dealPrice)}</Text>
              <TouchableOpacity onPress={() => removeFromCart(item.service.id)} hitSlop={8} style={{ marginLeft: 10 }}>
                <Ionicons name="trash-outline" size={20} color={theme.danger} />
              </TouchableOpacity>
            </View>
          ))}

          <Text style={styles.section}>{t('Contact details')}</Text>
          <TextInput style={styles.input} placeholder={t('Full name')} placeholderTextColor={theme.muted} value={name} onChangeText={setName} />
          <TextInput style={styles.input} placeholder={t('Mobile number (10 digit)')} placeholderTextColor={theme.muted} keyboardType="phone-pad" value={phone} onChangeText={setPhone} />

          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>{t('Total payable')}</Text>
            <Text style={styles.totalValue}>{formatINR(cartTotal)}</Text>
          </View>

          {busy ? (
            <View style={styles.busy}>
              <ActivityIndicator color={theme.accent} />
              <Text style={styles.busyText}>{status}</Text>
            </View>
          ) : (
            <Button title={t('Pay') + ' ' + formatINR(cartTotal)} icon="lock-closed-outline" variant="success" onPress={pay} style={{ marginTop: 16 }} />
          )}
          <Text style={styles.note}>Payment ek secure payment page par hoga. Payment confirm hone ke baad order apne aap ban jayega.</Text>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: theme.muted, marginTop: 10, fontSize: 16 },
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 16, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: theme.border },
  itemName: { color: theme.text, fontWeight: '700' },
  itemSub: { color: theme.muted, fontSize: 12, marginTop: 2 },
  itemPrice: { color: theme.accent, fontWeight: '800' },
  section: { color: theme.text, fontSize: 16, fontWeight: '800', marginTop: 18, marginBottom: 10 },
  input: { backgroundColor: theme.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: theme.text, borderWidth: 1, borderColor: theme.border, marginBottom: 10 },
  totalBox: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, padding: 14, backgroundColor: theme.surfaceAlt, borderRadius: 14 },
  totalLabel: { color: theme.muted, fontWeight: '600' },
  totalValue: { color: theme.text, fontSize: 20, fontWeight: '900' },
  busy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  busyText: { color: theme.muted, marginLeft: 10 },
  note: { color: theme.muted, fontSize: 11, textAlign: 'center', marginTop: 12, lineHeight: 16 }
});

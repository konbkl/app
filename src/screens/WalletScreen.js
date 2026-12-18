import { t } from '../i18n';
import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store';
import { theme } from '../theme';
import { api } from '../api';
import { Button, GradientCard, formatINR } from '../ui';
import { runPayment } from '../payment';

export default function WalletScreen({ navigation }) {
  const { user, refreshUser } = useApp();
  const [amount, setAmount] = useState('100');
  const [busy, setBusy] = useState(false);

  useEffect(() => { refreshUser(); }, []);

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={styles.title}>{t('Wallet')}</Text>
        <View style={styles.center}>
          <Ionicons name="wallet-outline" size={56} color={theme.muted} />
          <Text style={styles.muted}>{t('Log in to see your wallet')}</Text>
          <Button title={t('Log in')} onPress={() => navigation.navigate('Profile')} style={{ marginTop: 16 }} />
        </View>
      </SafeAreaView>
    );
  }

  const addMoney = async () => {
    const amt = Number(amount);
    if (!amt || amt < 1) { Alert.alert(t('Please enter an amount'), t('Minimum amount is ₹1.')); return; }
    setBusy(true);
    try {
      const orderId = 'WLT-' + Date.now().toString().slice(-6);
      const result = await runPayment({
        amount: amt,
        name: user.name || user.email.split('@')[0],
        phone: String(user.phone || '').replace(/\D/g, '').slice(-10) || '9876543210',
        remark: 'WALLET',
        orderId
      });
      if (!result) {
        Alert.alert(t('Payment not confirmed'), t('If money was deducted, send this order ID to WhatsApp support: ') + orderId);
        return;
      }
      // Website flow: admin is notified and credits the wallet after verification
      try {
        await api.notifyDeposit({ email: user.email, amount: amt, orderId: result.gatewayOrderId, utr: result.utr || null });
      } catch (e) {}
      Alert.alert(t('Payment received'), t('Wallet balance will update after verification.'));
      refreshUser();
    } catch (e) {
      Alert.alert(t('Error'), e.message || t('Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>{t('Wallet')}</Text>
      <View style={{ padding: 16 }}>
        <GradientCard colors={['#1F4E8C', '#163C6E']} style={{ padding: 22 }}>
          <Text style={styles.balLabel}>{t('Current balance')}</Text>
          <Text style={styles.balValue}>{formatINR(user.walletBalance || 0)}</Text>
          <Text style={styles.balSub}>{user.name} · {user.tier || t('Member')}</Text>
        </GradientCard>

        <Text style={styles.section}>{t('Add money')}</Text>
        <View style={styles.quick}>
          {['100', '250', '500', '1000'].map((v) => (
            <Button key={v} title={'₹' + v} variant="secondary" onPress={() => setAmount(v)} style={{ flex: 1, marginHorizontal: 4, paddingHorizontal: 0 }} />
          ))}
        </View>
        <TextInput style={styles.input} keyboardType="number-pad" value={amount} onChangeText={setAmount} placeholder={t('Amount')} placeholderTextColor={theme.muted} />
        {busy ? <ActivityIndicator color={theme.accent} style={{ marginTop: 16 }} /> : (
          <Button title={t('Add money') + ' ' + formatINR(Number(amount) || 0)} icon="add-circle-outline" variant="success" onPress={addMoney} style={{ marginTop: 12 }} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },
  title: { color: theme.text, fontSize: 20, fontWeight: '800', paddingHorizontal: 16, paddingVertical: 12 },
  center: { alignItems: 'center', marginTop: 60 },
  muted: { color: theme.muted, marginTop: 10 },
  balLabel: { color: '#D6E2F2', fontSize: 13 },
  balValue: { color: '#fff', fontSize: 34, fontWeight: '900', marginTop: 4 },
  balSub: { color: '#C7D7EC', marginTop: 8, fontSize: 12 },
  section: { color: theme.text, fontWeight: '800', fontSize: 16, marginTop: 22, marginBottom: 10 },
  quick: { flexDirection: 'row', marginHorizontal: -4 },
  input: { backgroundColor: theme.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: theme.text, borderWidth: 1, borderColor: theme.border, marginTop: 12, fontSize: 16 }
});

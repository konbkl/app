import { t } from '../i18n';
import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store';
import { theme } from '../theme';
import { api } from '../api';
import { Button, GradientCard, formatINR } from '../ui';
import { WHATSAPP_NUMBER, API_BASE } from '../config';
import { LANGUAGES } from '../i18n';
import * as WebBrowser from 'expo-web-browser';

export default function ProfileScreen({ navigation }) {
  const { user, login, logout, refreshUser, lang, changeLang } = useApp();
  const [mode, setMode] = useState('login'); // login | signup | verify
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const doLogin = async () => {
    if (!email || !password) { Alert.alert(t('Please enter email and password')); return; }
    setBusy(true);
    try {
      const res = await api.login(email.trim().toLowerCase(), password);
      login(res.user);
      setPassword('');
    } catch (e) {
      Alert.alert(t('Login failed'), e.message);
    } finally { setBusy(false); }
  };

  const doSignup = async () => {
    if (!name || !email || !password) { Alert.alert(t('Please enter name, email and password')); return; }
    setBusy(true);
    try {
      const res = await api.signup({ name, email: email.trim().toLowerCase(), phone, password });
      if (res && res.next === 'verify') {
        setMode('verify');
        Alert.alert(t('Code sent'), t('Enter the 6-digit code sent to your email.'));
      } else if (res && res.user) {
        login(res.user);
      }
    } catch (e) {
      Alert.alert(t('Sign up failed'), e.message);
    } finally { setBusy(false); }
  };

  const doVerify = async () => {
    setBusy(true);
    try {
      const res = await api.verifyEmail(email.trim().toLowerCase(), code.trim());
      if (res && res.user) { login(res.user); setMode('login'); }
    } catch (e) {
      Alert.alert(t('Verification failed'), e.message);
    } finally { setBusy(false); }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          <Text style={{ color: theme.muted, fontWeight: '700', marginBottom: 8 }}>{t('Language')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 }}>
            {LANGUAGES.map((l) => (
              <TouchableOpacity key={l.code} onPress={() => changeLang(l.code)}
                style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 18, margin: 4, borderWidth: 1, borderColor: theme.border, backgroundColor: lang === l.code ? theme.primary : theme.surface }}>
                <Text style={{ color: '#fff', fontWeight: '600' }}>{l.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.title}>{mode === 'signup' ? t(t('Create account')) : mode === 'verify' ? t(t('Verify email')) : t(t('Login'))}</Text>

          {mode === 'signup' ? (
            <>
              <TextInput style={styles.input} placeholder={t(t('Full name'))} placeholderTextColor={theme.muted} value={name} onChangeText={setName} />
              <TextInput style={styles.input} placeholder={t(t('Mobile number'))} placeholderTextColor={theme.muted} keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
            </>
          ) : null}

          {mode !== 'verify' ? (
            <>
              <TextInput style={styles.input} placeholder={t(t('Email'))} placeholderTextColor={theme.muted} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
              <TextInput style={styles.input} placeholder={t(t('Password'))} placeholderTextColor={theme.muted} secureTextEntry value={password} onChangeText={setPassword} />
              <Button title={mode === 'signup' ? t(t('Sign up')) : t(t('Login'))} onPress={mode === 'signup' ? doSignup : doLogin} disabled={busy} style={{ marginTop: 6 }} />
              <TouchableOpacity onPress={() => setMode(mode === 'signup' ? 'login' : 'signup')} style={{ marginTop: 16, alignItems: 'center' }}>
                <Text style={styles.link}>{mode === 'signup' ? t('Already have an account? Log in') : t('Create a new account')}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.muted}>{email}</Text>
              <TextInput style={styles.input} placeholder="6 digit code" placeholderTextColor={theme.muted} keyboardType="number-pad" value={code} onChangeText={setCode} />
              <Button title={t(t('Verify'))} onPress={doVerify} disabled={busy} />
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          <Text style={{ color: theme.muted, fontWeight: '700', marginBottom: 8 }}>{t('Language')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 }}>
            {LANGUAGES.map((l) => (
              <TouchableOpacity key={l.code} onPress={() => changeLang(l.code)}
                style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 18, margin: 4, borderWidth: 1, borderColor: theme.border, backgroundColor: lang === l.code ? theme.primary : theme.surface }}>
                <Text style={{ color: '#fff', fontWeight: '600' }}>{l.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        <Text style={styles.title}>{t(t('Profile'))}</Text>
        <GradientCard colors={['#0C1F3A', '#12243F']} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{(user.name || user.email || 'A').charAt(0).toUpperCase()}</Text></View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.sub}>{user.email}</Text>
            <Text style={styles.sub}>{user.phone || ''}</Text>
          </View>
        </GradientCard>

        <View style={styles.stats}>
          <View style={styles.stat}><Text style={styles.statVal}>{formatINR(user.walletBalance || 0)}</Text><Text style={styles.statLbl}>{t(t('Wallet'))}</Text></View>
          <View style={styles.stat}><Text style={styles.statVal}>{user.totalOrders || 0}</Text><Text style={styles.statLbl}>{t(t('Orders'))}</Text></View>
          <View style={styles.stat}><Text style={styles.statVal}>{user.tier || t('Member')}</Text><Text style={styles.statLbl}>{t(t('Tier'))}</Text></View>
        </View>

        <Item icon="bag-handle-outline" label={t(t('My Orders'))} onPress={() => navigation.navigate('Tabs', { screen: t('My Orders') })} />
        <Item icon="wallet-outline" label={t(t('Wallet'))} onPress={() => navigation.navigate('Tabs', { screen: t('Wallet') })} />
        {user.role === 'admin' || user.role === 'owner' ? (
          <Item icon="shield-checkmark-outline" label={t(t('Admin panel'))} onPress={() => WebBrowser.openBrowserAsync(API_BASE + '/admin.html')} />
        ) : null}
        <Item icon="bug-outline" label="Problem report karein" onPress={() => navigation.navigate('Report')} />
        <Item icon="logo-whatsapp" label={t(t('WhatsApp Support'))} onPress={() => Linking.openURL('https://wa.me/' + WHATSAPP_NUMBER)} />
        <Item icon="refresh-outline" label={t(t('Refresh balance'))} onPress={refreshUser} />
        <Item icon="log-out-outline" label={t(t('Logout'))} danger onPress={() => Alert.alert(t('Log out?'), '', [{ text: t('Cancel'), style: 'cancel' }, { text: t('Logout'), style: 'destructive', onPress: logout }])} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Item({ icon, label, onPress, danger }) {
  return (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <Ionicons name={icon} size={20} color={danger ? theme.danger : theme.accent} />
      <Text style={[styles.itemText, danger && { color: theme.danger }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={theme.muted} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },
  title: { color: theme.text, fontSize: 22, fontWeight: '800', marginBottom: 16 },
  input: { backgroundColor: theme.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: theme.text, borderWidth: 1, borderColor: theme.border, marginBottom: 10, fontSize: 15 },
  link: { color: '#C9A24A', fontWeight: '600' },
  muted: { color: theme.muted, marginBottom: 10 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  name: { color: '#fff', fontWeight: '800', fontSize: 16 },
  sub: { color: '#C7D7EC', fontSize: 12, marginTop: 2 },
  stats: { flexDirection: 'row', marginTop: 14, marginBottom: 6 },
  stat: { flex: 1, backgroundColor: theme.surface, borderRadius: 14, padding: 12, alignItems: 'center', marginHorizontal: 4, borderWidth: 1, borderColor: theme.border },
  statVal: { color: theme.text, fontWeight: '800' },
  statLbl: { color: theme.muted, fontSize: 11, marginTop: 2 },
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 14, padding: 14, marginTop: 10, borderWidth: 1, borderColor: theme.border },
  itemText: { color: theme.text, flex: 1, marginLeft: 12, fontWeight: '600' }
});

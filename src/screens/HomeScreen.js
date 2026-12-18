import { t } from '../i18n';
import React from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, Dimensions, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store';
import { theme } from '../theme';
import { BrandTile, FeatureStrip, GradientCard } from '../ui';
import { WHATSAPP_NUMBER } from '../config';

const { width } = Dimensions.get('window');
const TILE_W = (width - 32 - 24) / 3;

export default function HomeScreen({ navigation }) {
  const { services, cart } = useApp();
  const popular = services.filter((s) => s.isPopular).slice(0, 6);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <Image source={require('../../assets/logo.png')} style={styles.logo} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.brand}>{t('Averon Deals')}</Text>
            <Text style={styles.brandSub}>{t('Your Premium Subscription Hub')}</Text>
          </View>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Cart')}>
            <Ionicons name="cart-outline" size={22} color={theme.text} />
            {cart.length > 0 ? (
              <View style={styles.badge}><Text style={styles.badgeText}>{cart.length}</Text></View>
            ) : null}
          </TouchableOpacity>
        </View>

        {/* Hero */}
        <GradientCard colors={['#0C1F3A', '#163C6E', '#1F4E8C']} style={styles.hero}>
          <Text style={styles.heroTitle}>{t('Entertainment')}{'\n'}<Text style={{ color: theme.accent }}>{t('Savings Too!')}</Text></Text>
          <Text style={styles.heroSub}>{t('Get All Premium Subscriptions at Best Prices')}</Text>
          <TouchableOpacity style={styles.heroBtn} onPress={() => navigation.navigate('Categories')}>
            <Text style={styles.heroBtnText}>Explore Now  →</Text>
          </TouchableOpacity>
        </GradientCard>

        <View style={{ marginTop: 16 }}>
          <FeatureStrip />
        </View>

        {/* Popular */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>{t('Popular Subscriptions')}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
            <Text style={styles.viewAll}>{t('View All →')}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.grid}>
          {popular.map((s) => (
            <TouchableOpacity key={s.id} style={[styles.popTile, { width: TILE_W }]} onPress={() => navigation.navigate('Product', { serviceId: s.id })}>
              <BrandTile service={s} size={70} />
              <Text style={styles.popName} numberOfLines={2}>{s.name}</Text>
              <Text style={styles.popPrice}>From ₹{s.dealPrice}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Special offers */}
        <GradientCard colors={['#C9A24A', '#8A6A2A']} style={styles.offer}>
          <View style={{ flex: 1 }}>
            <Text style={styles.offerTitle}>{t('Special Offers')}</Text>
            <Text style={styles.offerSub}>{t('Exclusive deals for you!')}</Text>
          </View>
          <TouchableOpacity style={styles.offerBtn} onPress={() => navigation.navigate('Categories')}>
            <Text style={styles.offerBtnText}>{t('Grab Now')}</Text>
          </TouchableOpacity>
        </GradientCard>

        <TouchableOpacity style={styles.support} onPress={() => Linking.openURL('https://wa.me/' + WHATSAPP_NUMBER)}>
          <Ionicons name="logo-whatsapp" size={18} color={theme.success} />
          <Text style={styles.supportText}>{t('Need help? Chat with us on WhatsApp')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  logo: { width: 76, height: 76, borderRadius: 38 },
  brand: { color: theme.text, fontSize: 24, fontWeight: '900' },
  brandSub: { color: theme.muted, fontSize: 13 },
  iconBtn: { width: 50, height: 50, borderRadius: 25, backgroundColor: theme.surface, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 4, right: 4, backgroundColor: theme.danger, borderRadius: 9, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  hero: { marginHorizontal: 16, marginTop: 12, padding: 20 },
  heroTitle: { color: '#fff', fontSize: 30, fontWeight: '900', lineHeight: 36 },
  heroSub: { color: '#D6E2F2', marginTop: 8, fontSize: 15 },
  heroBtn: { alignSelf: 'flex-start', backgroundColor: theme.primary, borderRadius: 22, paddingVertical: 10, paddingHorizontal: 18, marginTop: 16 },
  heroBtnText: { color: '#fff', fontWeight: '700' },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginTop: 22, marginBottom: 10 },
  sectionTitle: { color: theme.text, fontSize: 20, fontWeight: '800' },
  viewAll: { color: '#C9A24A', fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 16, rowGap: 12 },
  popTile: { backgroundColor: theme.surface, borderRadius: 18, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: theme.border, minHeight: 180 },
  popName: { color: theme.text, fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 10, minHeight: 36 },
  popPrice: { color: theme.accent, fontSize: 12, fontWeight: '700', marginTop: 4 },
  offer: { marginHorizontal: 16, marginTop: 22, flexDirection: 'row', alignItems: 'center' },
  offerTitle: { color: '#fff', fontSize: 22, fontWeight: '900' },
  offerSub: { color: '#F3E7C4', marginTop: 2 },
  offerCode: { color: '#FBF6E6', marginTop: 6, fontSize: 12 },
  offerBtn: { backgroundColor: '#fff', borderRadius: 18, paddingVertical: 8, paddingHorizontal: 12, marginLeft: 10 },
  offerBtnText: { color: '#8A6A2A', fontWeight: '800' },
  support: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 20, padding: 12 },
  supportText: { color: theme.muted, marginLeft: 8, fontSize: 13 }
});

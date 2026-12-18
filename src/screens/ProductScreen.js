import { t } from '../i18n';
import React from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, Share, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store';
import { theme } from '../theme';
import { Header, Feature, Button, formatINR, GradientCard, hasLogo } from '../ui';

export default function ProductScreen({ route, navigation }) {
  const { services, addToCart, cart } = useApp();
  const service = services.find((s) => s.id === route.params.serviceId);

  if (!service) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Header title={t('Product')} onBack={() => navigation.goBack()} />
        <Text style={styles.muted}>Ye service ab available nahi hai.</Text>
      </SafeAreaView>
    );
  }

  const inCart = cart.some((i) => i.service.id === service.id);
  const color = service.brandColor || theme.primary;

  const onAdd = () => {
    addToCart(service);
    Alert.alert(t('Added to cart'), service.name, [
      { text: t('Browse more'), style: 'cancel' },
      { text: t('Open cart'), onPress: () => navigation.navigate(t('Cart')) }
    ]);
  };

  const onShare = () => Share.share({ message: `${service.name} - ${formatINR(service.dealPrice)} - Averon Deals` }).catch(() => {});

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Header
        title={t('Product Details')}
        onBack={() => navigation.goBack()}
        right={<TouchableOpacity onPress={onShare}><Ionicons name="share-social-outline" size={22} color={theme.text} /></TouchableOpacity>}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: color }]}>
          {hasLogo(service) ? (
            <View style={{ width: 96, height: 96, backgroundColor: '#fff', borderRadius: 22, padding: 12, marginBottom: 8 }}>
              <Image source={{ uri: service.logo }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
            </View>
          ) : (
            <Text style={styles.heroName}>{service.shortCode || service.name.slice(0, 2).toUpperCase()}</Text>
          )}
          <Text style={styles.heroTitle}>{service.name}</Text>
          <Text style={styles.heroSub}>{service.tagline}</Text>
        </View>

        {/* Feature strip */}
        <View style={styles.features}>
          <Feature icon="flash-outline" label="Instant Activation" />
          <Feature icon="shield-checkmark-outline" label="100% Safe" />
          <Feature icon="headset-outline" label="24x7 Support" />
        </View>

        {/* Plan */}
        <Text style={styles.section}>{t('Choose Plan')}</Text>
        <GradientCard colors={['#0C1F3A', '#12243F']} style={styles.plan}>
          <View style={styles.planTop}>
            <Text style={styles.planDur}>{service.duration}</Text>
            {service.discountPercent > 0 ? (
              <View style={styles.save}><Text style={styles.saveText}>{t('Save')} {service.discountPercent}%</Text></View>
            ) : null}
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatINR(service.dealPrice)}</Text>
            {service.originalPrice ? <Text style={styles.old}>{formatINR(service.originalPrice)}</Text> : null}
          </View>
          <View style={styles.stockRow}>
            <Ionicons name="checkmark-circle" size={16} color={theme.success} />
            <Text style={styles.stockText}>{t(service.stockStatus || 'In Stock')}{service.instantDelivery ? ' · ' + t('Instant delivery') : ''}</Text>
          </View>
        </GradientCard>

        {/* About */}
        <Text style={styles.section}>About {service.name}</Text>
        <Text style={styles.body}>{service.tagline}</Text>
        {service.replacementPolicy ? (
          <View style={styles.infoBox}>
            <Ionicons name="refresh-circle-outline" size={20} color={theme.accent} />
            <Text style={styles.infoText}>{service.replacementPolicy}</Text>
          </View>
        ) : null}

        {Array.isArray(service.specs) && service.specs.length ? (
          <>
            <Text style={styles.section}>{t('Specifications')}</Text>
            <View style={styles.specBox}>
              {service.specs.map((sp, idx) => (
                <View key={idx} style={[styles.specRow, idx > 0 && { borderTopWidth: 1, borderTopColor: theme.border }]}>
                  <Text style={styles.specLabel}>{sp.label}</Text>
                  <Text style={styles.specValue}>{sp.value}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {service.terms ? (
          <>
            <Text style={styles.section}>{t('Terms')}</Text>
            <Text style={styles.body}>{service.terms}</Text>
          </>
        ) : null}
      </ScrollView>

      {/* Sticky buy bar */}
      <View style={styles.buyBar}>
        <View>
          <Text style={styles.buyLabel}>{t('Total')}</Text>
          <Text style={styles.buyPrice}>{formatINR(service.dealPrice)}</Text>
        </View>
        {inCart ? (
          <Button title={t('In cart')} icon="cart" variant="secondary" onPress={() => navigation.navigate('Cart')} style={{ flex: 1, marginLeft: 12 }} />
        ) : (
          <Button title={t('Add to Cart')} icon="cart-outline" onPress={onAdd} style={{ flex: 1, marginLeft: 12 }} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.bg },
  muted: { color: theme.muted, textAlign: 'center', marginTop: 40 },
  hero: { marginHorizontal: 16, borderRadius: 22, padding: 22, alignItems: 'center', minHeight: 240, justifyContent: 'center' },
  heroName: { color: 'rgba(255,255,255,0.35)', fontSize: 64, fontWeight: '900' },
  heroTitle: { color: '#fff', fontSize: 24, fontWeight: '900', textAlign: 'center', marginTop: 4 },
  heroSub: { color: '#E6EEF8', textAlign: 'center', marginTop: 6, fontSize: 13 },
  features: { flexDirection: 'row', backgroundColor: theme.surface, borderRadius: 18, paddingVertical: 14, marginHorizontal: 16, marginTop: 14, borderWidth: 1, borderColor: theme.border },
  section: { color: theme.text, fontSize: 17, fontWeight: '800', marginHorizontal: 16, marginTop: 22, marginBottom: 10 },
  plan: { marginHorizontal: 16, borderWidth: 2, borderColor: theme.primary },
  planTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planDur: { color: theme.text, fontSize: 16, fontWeight: '700' },
  save: { backgroundColor: theme.success, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  saveText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 10 },
  price: { color: theme.accent, fontSize: 26, fontWeight: '900' },
  old: { color: theme.muted, textDecorationLine: 'line-through', marginLeft: 10, fontSize: 14 },
  stockRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  stockText: { color: theme.muted, marginLeft: 6, fontSize: 12 },
  body: { color: theme.muted, marginHorizontal: 16, lineHeight: 20 },
  infoBox: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: theme.surface, borderRadius: 14, padding: 12, marginHorizontal: 16, marginTop: 12, borderWidth: 1, borderColor: theme.border },
  infoText: { color: theme.text, marginLeft: 8, flex: 1, fontSize: 13, lineHeight: 18 },
  specBox: { marginHorizontal: 16, backgroundColor: theme.surface, borderRadius: 14, borderWidth: 1, borderColor: theme.border },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 12 },
  specLabel: { color: theme.muted, fontSize: 13 },
  specValue: { color: theme.text, fontSize: 13, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 },
  buyBar: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: theme.tabBg, borderTopWidth: 1, borderTopColor: theme.border },
  buyLabel: { color: theme.muted, fontSize: 12 },
  buyPrice: { color: theme.text, fontSize: 18, fontWeight: '800' }
});

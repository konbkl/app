import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from './theme';
import { t } from './i18n';

export function Header({ title, onBack, right }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerSide}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} hitSlop={10}>
            <Ionicons name="chevron-back" size={26} color={theme.text} />
          </TouchableOpacity>
        ) : null}
      </View>
      <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
      <View style={[styles.headerSide, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  );
}

export function Feature({ icon, label }) {
  return (
    <View style={styles.feature}>
      <Ionicons name={icon} size={22} color={theme.accent} />
      <Text style={styles.featureText}>{t(label)}</Text>
    </View>
  );
}

export function FeatureStrip() {
  return (
    <View style={styles.featureStrip}>
      <Feature icon="flash-outline" label="Instant Delivery" />
      <Feature icon="shield-checkmark-outline" label="100% Safe" />
      <Feature icon="headset-outline" label="24x7 Support" />
      <Feature icon="star-outline" label="Best Prices" />
    </View>
  );
}

export function hasLogo(service) {
  return !!(service && typeof service.logo === 'string' && /^(https?:|data:image)/.test(service.logo));
}

export function BrandTile({ service, size = 64 }) {
  const color = service.brandColor || theme.primary;
  if (hasLogo(service)) {
    // Real brand logo uploaded from the website admin panel (Services > Logo)
    return (
      <View style={[styles.tile, { width: size, height: size, backgroundColor: '#FFFFFF', borderRadius: size * 0.22, padding: size * 0.12 }]}>
        <Image source={{ uri: service.logo }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
      </View>
    );
  }
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: color, borderRadius: size * 0.22 }]}>
      <Text style={[styles.tileText, { fontSize: size * 0.3 }]}>{service.shortCode || service.name.slice(0, 2).toUpperCase()}</Text>
    </View>
  );
}

export function GradientCard({ colors, children, style }) {
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.card, style]}>
      {children}
    </LinearGradient>
  );
}

export function Button({ title, onPress, icon, disabled, variant = 'primary', style }) {
  const bg = variant === 'primary' ? theme.primary : variant === 'success' ? theme.success : theme.surfaceAlt;
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.8}
      style={[styles.button, { backgroundColor: bg, opacity: disabled ? 0.5 : 1 }, style]}>
      {icon ? <Ionicons name={icon} size={18} color="#fff" style={{ marginRight: 8 }} /> : null}
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function formatINR(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN');
}

export const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  headerSide: { width: 64, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', color: theme.text, fontSize: 20, fontWeight: '800' },
  feature: { alignItems: 'center', flex: 1 },
  featureText: { color: theme.text, fontSize: 11, textAlign: 'center', marginTop: 4, fontWeight: '600' },
  featureStrip: { flexDirection: 'row', backgroundColor: theme.surface, borderRadius: 18, paddingVertical: 14, borderWidth: 1, borderColor: theme.border, marginHorizontal: 16 },
  tile: { alignItems: 'center', justifyContent: 'center' },
  tileText: { color: '#fff', fontWeight: '800' },
  card: { borderRadius: 18, padding: 16 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 18 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 }
});

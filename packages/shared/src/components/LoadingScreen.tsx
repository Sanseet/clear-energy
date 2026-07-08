import React from 'react';
import { View, Image, ActivityIndicator, StyleSheet, ImageSourcePropType } from 'react-native';

const BRAND = '#0F766E';

/**
 * Branded loading state — shows the Clear Energy logo with a spinner underneath.
 * Each app passes its own `require('../../assets/clear_energy_logo.png')` in,
 * since Metro requires static, per-app require() paths.
 */
export function LoadingScreen({ logo }: { logo: ImageSourcePropType }) {
  return (
    <View style={styles.container}>
      <Image source={logo} style={styles.logo} resizeMode="contain" />
      <ActivityIndicator size="large" color={BRAND} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' },
  logo: { width: 96, height: 96, marginBottom: 20 },
  spinner: { marginTop: 4 },
});

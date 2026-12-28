// Logo My Recipe: ilustrasi topi koki + daun hijau sesuai referensi desain.
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

const LOGO_IMG = require('../../assets/my-recipe-logo.png');

interface Props {
  showTagline?: boolean;
  compact?: boolean;
}

export function BrandLogo({ showTagline = false, compact = false }: Props) {
  return (
    <View style={styles.wrap}>
      <Image
        source={LOGO_IMG}
        style={[styles.logo, compact && styles.logoCompact]}
        resizeMode="contain"
      />
      <Text style={[styles.title, compact && styles.titleCompact]}>My Recipe</Text>
      {showTagline ? (
        <Text style={styles.tagline}>{'Berbagi Resep,\nMasak Lebih Mudah!'}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  logo: {
    width: 112,
    height: 112,
  },
  logoCompact: {
    width: 90,
    height: 90,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: colors.primaryDark,
    marginTop: 0,
    letterSpacing: -0.4,
  },
  titleCompact: {
    fontSize: 25,
    marginTop: 2,
  },
  tagline: {
    fontSize: 13.5,
    color: '#344035',
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 19,
  },
});

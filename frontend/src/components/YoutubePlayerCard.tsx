// Pemutar video tutorial YouTube tersemat pada halaman Detail Resep.
// Memenuhi NF07: jika video tidak tersedia atau gagal diputar, tampilkan pesan
// beserta tombol untuk membuka tautan langsung di YouTube.
import React, { useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { colors, radius } from '../theme';

interface Props {
  videoId: string;
  videoUrl: string;
}

export function YoutubePlayerCard({ videoId, videoUrl }: Props) {
  const [failed, setFailed] = useState(false);
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;

  const openYoutube = () => {
    Linking.openURL(videoUrl).catch(() => {});
  };

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Video tutorial</Text>
        <Pressable onPress={openYoutube} style={styles.linkBtn}>
          <Ionicons name="logo-youtube" size={16} color={colors.danger} />
          <Text style={styles.linkText}>Buka di YouTube</Text>
        </Pressable>
      </View>

      {failed ? (
        <View style={styles.fallbackBox}>
          <Ionicons name="alert-circle-outline" size={28} color={colors.warning} />
          <Text style={styles.fallbackText}>
            Video tidak dapat diputar di dalam aplikasi. Anda dapat membukanya langsung di YouTube.
          </Text>
          <Pressable onPress={openYoutube} style={styles.fallbackBtn}>
            <Text style={styles.fallbackBtnText}>Buka di YouTube</Text>
          </Pressable>
        </View>
      ) : Platform.OS === 'web' ? (
        <View style={styles.playerBox}>
          {React.createElement('iframe', {
            src: embedUrl,
            title: 'Video tutorial YouTube',
            style: { width: '100%', height: 210, border: 0 },
            allow:
              'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
            allowFullScreen: true,
          })}
        </View>
      ) : (
        <View style={styles.playerBox}>
          <WebView
            source={{ uri: embedUrl }}
            style={styles.webview}
            allowsFullscreenVideo
            javaScriptEnabled
            domStorageEnabled
            onError={() => setFailed(true)}
            onHttpError={() => setFailed(true)}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  heading: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  playerBox: {
    height: 210,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: '#000',
    borderWidth: 1,
    borderColor: colors.border,
  },
  webview: {
    flex: 1,
    backgroundColor: '#000',
  },
  fallbackBox: {
    backgroundColor: colors.warningLight,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#FFE0B2',
    padding: 16,
    alignItems: 'center',
    gap: 10,
  },
  fallbackText: {
    fontSize: 13,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 19,
  },
  fallbackBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.sm,
  },
  fallbackBtnText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 13,
  },
});

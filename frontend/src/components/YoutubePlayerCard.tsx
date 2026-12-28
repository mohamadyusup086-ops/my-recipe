// Pemutar video tutorial YouTube tersemat pada halaman Detail Resep.
// Memenuhi NF07: jika video tidak tersedia atau gagal diputar, tampilkan pesan
// beserta tombol untuk membuka tautan langsung di YouTube.
import React, { useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { colors, radius } from '../theme';

const APP_ORIGIN = 'https://my-recipe.app';
const ANDROID_CHROME_UA =
  'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';

interface Props {
  videoId: string;
  videoUrl: string;
}

export function YoutubePlayerCard({ videoId, videoUrl }: Props) {
  const [failed, setFailed] = useState(false);
  const webEmbedUrl = `https://www.youtube.com/embed/${videoId}?rel=0&playsinline=1&modestbranding=1`;
  const nativeEmbedUrl = `${webEmbedUrl}&origin=${encodeURIComponent(APP_ORIGIN)}`;

  // Memakai origin aplikasi non-YouTube + referrerpolicy agar tidak terkena Error 153 / 152-4.
  const embedHtml = `<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
    <style>
      html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: #000; overflow: hidden; }
      iframe { width: 100%; height: 100%; border: 0; }
    </style>
  </head>
  <body>
    <iframe
      src="${nativeEmbedUrl}"
      title="Video tutorial YouTube"
      referrerpolicy="strict-origin-when-cross-origin"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen
    ></iframe>
  </body>
</html>`;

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
            src: webEmbedUrl,
            title: 'Video tutorial YouTube',
            referrerPolicy: 'strict-origin-when-cross-origin',
            style: { width: '100%', height: 210, border: 0 },
            allow:
              'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
            allowFullScreen: true,
          })}
        </View>
      ) : (
        <View style={styles.playerBox}>
          <WebView
            originWhitelist={['*']}
            source={{ html: embedHtml, baseUrl: APP_ORIGIN }}
            userAgent={Platform.OS === 'android' ? ANDROID_CHROME_UA : undefined}
            style={styles.webview}
            allowsFullscreenVideo
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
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

import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { hydrateSession } from '../src/authSlice';
import { store, useAppDispatch, useAppSelector } from '../src/store';
import { colors, shadow } from '../src/theme';

function RootNavigator() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const segments = useSegments();
  const { token, hydrated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(hydrateSession());
  }, [dispatch]);

  useEffect(() => {
    if (!hydrated) return;
    const inAuthGroup = segments[0] === '(auth)';

    if (!token && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (token && inAuthGroup) {
      router.replace('/(private)/(tabs)');
    }
  }, [hydrated, token, segments, router]);

  if (!hydrated) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  const content = (
    <SafeAreaProvider>
      <Provider store={store}>
        <StatusBar style="dark" />
        <RootNavigator />
      </Provider>
    </SafeAreaProvider>
  );

  // Khusus Web: tampilkan dalam bingkai proporsi mobile di tengah layar
  // agar foto kartu 2 kolom, tab bar, dan halaman Login tidak melar terlalu lebar.
  if (Platform.OS === 'web') {
    return (
      <View style={styles.webBackdrop}>
        <View style={[styles.webFrame, shadow]}>{content}</View>
      </View>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  webBackdrop: {
    flex: 1,
    backgroundColor: '#E8EFE8',
    alignItems: 'center',
  },
  webFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    backgroundColor: colors.background,
    overflow: 'hidden',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border,
  },
});

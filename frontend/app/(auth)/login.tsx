import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { clearAuthError, loginUser } from '../../src/authSlice';
import { BrandLogo } from '../../src/components/BrandLogo';
import { useAppDispatch, useAppSelector } from '../../src/store';
import { colors, radius, shadow } from '../../src/theme';

const VEGGIES_IMG = require('../../assets/auth-veggies.png');

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const { loading, error, fieldErrors } = useAppSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleLogin = () => {
    dispatch(loginUser({ email: email.trim(), password }));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Glow hijau sangat lembut di sudut kiri atas */}
        <View style={styles.topLeftGlow} pointerEvents="none" />

        {/* Dekorasi daun halus di kiri atas */}
        <View style={styles.leafLeft} pointerEvents="none">
          <Ionicons name="leaf" size={26} color="#AED581" style={{ transform: [{ rotate: '-38deg' }] }} />
        </View>

        {/* Gelombang hijau berlapis di bagian bawah */}
        <View style={styles.waveBack} pointerEvents="none" />
        <View style={styles.waveFront} pointerEvents="none" />

        {/* Ilustrasi tomat & sayuran segar di sudut kiri bawah */}
        <Image
          source={VEGGIES_IMG}
          style={styles.veggies}
          resizeMode="contain"
          pointerEvents="none"
        />

        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.inner}>
            <BrandLogo showTagline />

            <Text style={styles.heading}>Selamat Datang</Text>
            <Text style={styles.subHeading}>Masuk untuk melanjutkan</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.form}>
              <View style={[styles.inputWrap, fieldErrors.email && styles.inputError]}>
                <Ionicons name="mail-outline" size={20} color={colors.text} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Email"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  style={styles.input}
                />
              </View>
              {fieldErrors.email ? <Text style={styles.fieldError}>{fieldErrors.email}</Text> : null}

              <View style={[styles.inputWrap, fieldErrors.password && styles.inputError]}>
                <Ionicons name="lock-closed-outline" size={20} color={colors.text} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Kata Sandi"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  style={styles.input}
                />
                <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>
              {fieldErrors.password ? (
                <Text style={styles.fieldError}>{fieldErrors.password}</Text>
              ) : null}

              <Pressable
                onPress={handleLogin}
                disabled={loading}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  shadow,
                  pressed && styles.pressed,
                  loading && styles.disabled,
                ]}
              >
                {loading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.primaryBtnText}>Masuk</Text>
                )}
              </Pressable>
            </View>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Belum punya akun? </Text>
              <Link href="/(auth)/register" asChild>
                <Pressable>
                  <Text style={styles.linkText}>Daftar</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1, backgroundColor: colors.white },
  topLeftGlow: {
    position: 'absolute',
    top: -90,
    left: -90,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#EDF7E6',
    opacity: 0.75,
  },
  leafLeft: {
    position: 'absolute',
    top: 104,
    left: 24,
    opacity: 0.85,
  },
  waveBack: {
    position: 'absolute',
    bottom: -80,
    left: -40,
    right: -60,
    height: 170,
    borderTopLeftRadius: 260,
    borderTopRightRadius: 140,
    backgroundColor: '#E3F2D6',
    transform: [{ rotate: '-4deg' }],
  },
  waveFront: {
    position: 'absolute',
    bottom: -102,
    left: -10,
    right: -50,
    height: 155,
    borderTopLeftRadius: 240,
    borderTopRightRadius: 120,
    backgroundColor: '#C5E1A5',
    opacity: 0.55,
    transform: [{ rotate: '-6deg' }],
  },
  veggies: {
    position: 'absolute',
    bottom: -4,
    left: -6,
    width: 156,
    height: 116,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 110,
  },
  inner: {
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  heading: {
    fontSize: 23,
    fontWeight: '800',
    color: '#111811',
    textAlign: 'center',
    marginTop: 28,
  },
  subHeading: {
    fontSize: 13.5,
    color: '#4B574C',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 22,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerLight,
    padding: 12,
    borderRadius: radius.sm,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  form: {
    gap: 13,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#E2E8E2',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    padding: 0,
  },
  inputError: {
    borderColor: colors.danger,
  },
  fieldError: {
    fontSize: 12,
    color: colors.danger,
    marginTop: -6,
    marginLeft: 4,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  pressed: { opacity: 0.9 },
  disabled: { opacity: 0.7 },
  primaryBtnText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
  },
  footerText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primaryDark,
  },
});

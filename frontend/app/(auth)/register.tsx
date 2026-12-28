import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { clearAuthError, registerUser } from '../../src/authSlice';
import { BrandLogo } from '../../src/components/BrandLogo';
import { useAppDispatch, useAppSelector } from '../../src/store';
import { colors, radius, shadow } from '../../src/theme';

export default function RegisterScreen() {
  const dispatch = useAppDispatch();
  const { loading, error, fieldErrors } = useAppSelector((state) => state.auth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleRegister = () => {
    setLocalError(null);
    if (password !== confirmPassword) {
      setLocalError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    dispatch(registerUser({ name: name.trim(), email: email.trim(), password }));
  };

  const displayError = localError || error;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Dekorasi daun halus kiri & kanan atas */}
        <View style={styles.leafLeft} pointerEvents="none">
          <Ionicons name="leaf" size={22} color="#AED581" style={{ transform: [{ rotate: '-40deg' }] }} />
        </View>
        <View style={styles.leafRight} pointerEvents="none">
          <Ionicons name="leaf" size={24} color="#C5E1A5" style={{ transform: [{ rotate: '25deg' }] }} />
        </View>

        {/* Gelombang hijau berlapis di bagian bawah */}
        <View style={styles.waveBack} pointerEvents="none" />
        <View style={styles.waveFront} pointerEvents="none" />

        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.inner}>
            <BrandLogo compact />

            <Text style={styles.title}>Daftar Akun</Text>
            <Text style={styles.subtitle}>{'Bergabung dengan komunitas\npecinta masak'}</Text>

            {displayError ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.errorText}>{displayError}</Text>
              </View>
            ) : null}

            <View style={styles.form}>
              <View style={[styles.inputWrap, fieldErrors.name && styles.inputError]}>
                <Ionicons name="person-outline" size={20} color={colors.text} />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Nama Lengkap"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
              {fieldErrors.name ? <Text style={styles.fieldError}>{fieldErrors.name}</Text> : null}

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

              <View style={styles.inputWrap}>
                <Ionicons name="lock-closed-outline" size={20} color={colors.text} />
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Konfirmasi Kata Sandi"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  style={styles.input}
                />
              </View>

              <Pressable
                onPress={handleRegister}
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
                  <Text style={styles.primaryBtnText}>Buat Akun</Text>
                )}
              </Pressable>
            </View>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Sudah punya akun? </Text>
              <Link href="/(auth)/login" asChild>
                <Pressable>
                  <Text style={styles.linkText}>Masuk</Text>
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
  leafLeft: {
    position: 'absolute',
    top: 120,
    left: 22,
    opacity: 0.75,
  },
  leafRight: {
    position: 'absolute',
    top: 46,
    right: 26,
    opacity: 0.8,
  },
  waveBack: {
    position: 'absolute',
    bottom: -75,
    left: -50,
    right: -70,
    height: 150,
    borderTopLeftRadius: 210,
    borderTopRightRadius: 170,
    backgroundColor: '#E8F5E9',
  },
  waveFront: {
    position: 'absolute',
    bottom: -92,
    left: -30,
    right: -30,
    height: 138,
    borderTopLeftRadius: 160,
    borderTopRightRadius: 240,
    backgroundColor: '#C5E1A5',
    opacity: 0.65,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingTop: 18,
    paddingBottom: 92,
  },
  inner: {
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    marginTop: 14,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 18,
    lineHeight: 19,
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
    gap: 12,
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
    paddingVertical: 12,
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

import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { fetchProfile, logoutUser, updateProfile } from '../../../src/authSlice';
import { RecipeCard } from '../../../src/components/RecipeCard';
import { fetchMyRecipes } from '../../../src/recipesSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { colors, radius } from '../../../src/theme';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, loading: authLoading } = useAppSelector((state) => state.auth);
  const { myRecipes, loadingMyRecipes } = useAppSelector((state) => state.recipes);

  const [refreshing, setRefreshing] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);

  const load = useCallback(async () => {
    await Promise.all([dispatch(fetchProfile()), dispatch(fetchMyRecipes())]);
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const openEditModal = () => {
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
    setCurrentPassword('');
    setNewPassword('');
    setModalError(null);
    setEditVisible(true);
  };

  const handleSaveProfile = async () => {
    setModalError(null);
    const payload: {
      name?: string;
      email?: string;
      current_password?: string;
      new_password?: string;
    } = {
      name: name.trim(),
      email: email.trim(),
    };
    if (newPassword) {
      payload.current_password = currentPassword;
      payload.new_password = newPassword;
    }
    const res = await dispatch(updateProfile(payload));
    if (updateProfile.fulfilled.match(res)) {
      setEditVisible(false);
      Alert.alert('Berhasil', 'Profil berhasil diperbarui.');
    } else {
      const errMsg =
        res.payload?.errors && Object.values(res.payload.errors)[0]
          ? Object.values(res.payload.errors)[0]
          : res.payload?.message ?? 'Gagal memperbarui profil.';
      setModalError(errMsg);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      dispatch(logoutUser());
      return;
    }
    Alert.alert('Keluar', 'Apakah Anda yakin ingin keluar dari akun ini?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => dispatch(logoutUser()) },
    ]);
  };

  const initials = (user?.name ?? 'U')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={myRecipes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.profileCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              <Text style={styles.userName}>{user?.name ?? '-'}</Text>
              <Text style={styles.userEmail}>{user?.email ?? '-'}</Text>

              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{user?.recipe_count ?? myRecipes.length}</Text>
                  <Text style={styles.statLabel}>Resep</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{user?.favorite_count ?? 0}</Text>
                  <Text style={styles.statLabel}>Favorit</Text>
                </View>
              </View>
            </View>

            <View style={styles.actions}>
              <Pressable onPress={openEditModal} style={styles.outlineBtn}>
                <Ionicons name="settings-outline" size={18} color={colors.text} />
                <Text style={styles.outlineBtnText}>Pengaturan akun</Text>
              </Pressable>

              <Pressable onPress={handleLogout} style={styles.logoutBtn}>
                <Ionicons name="log-out-outline" size={18} color={colors.white} />
                <Text style={styles.logoutBtnText}>Keluar</Text>
              </Pressable>
            </View>

            <Text style={styles.sectionTitle}>Resep saya</Text>
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => router.push(`/(private)/recipe/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          loadingMyRecipes ? (
            <ActivityIndicator size="small" color={colors.primary} style={styles.loader} />
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Kamu belum menambahkan resep.</Text>
            </View>
          )
        }
      />

      <Modal visible={editVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Pengaturan akun</Text>
            {modalError ? <Text style={styles.modalError}>{modalError}</Text> : null}

            <Text style={styles.label}>Nama lengkap</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={styles.input}
              placeholder="Nama lengkap"
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="Email"
            />

            <Text style={styles.label}>Kata sandi lama (opsional, jika ganti sandi)</Text>
            <TextInput
              value={currentPassword}
              onChangeText={setCurrentPassword}
              style={styles.input}
              secureTextEntry
              placeholder="Kata sandi lama"
            />

            <Text style={styles.label}>Kata sandi baru (opsional)</Text>
            <TextInput
              value={newPassword}
              onChangeText={setNewPassword}
              style={styles.input}
              secureTextEntry
              placeholder="Minimal 8 karakter"
            />

            <View style={styles.modalButtons}>
              <Pressable
                onPress={() => setEditVisible(false)}
                style={[styles.modalBtn, styles.modalCancel]}
              >
                <Text style={styles.modalCancelText}>Batal</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveProfile}
                disabled={authLoading}
                style={[styles.modalBtn, styles.modalSave]}
              >
                {authLoading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.modalSaveText}>Simpan</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, paddingBottom: 28 },
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: { fontSize: 24, fontWeight: '800', color: colors.primaryDark },
  userName: { fontSize: 20, fontWeight: '800', color: colors.text },
  userEmail: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    width: '100%',
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: 12, color: colors.textSecondary },
  statDivider: { width: 1, height: 28, backgroundColor: colors.border },
  actions: {
    gap: 10,
    marginTop: 14,
  },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: 12,
  },
  outlineBtnText: { fontSize: 15, fontWeight: '600', color: colors.text },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primaryDark,
    borderRadius: radius.sm,
    paddingVertical: 12,
  },
  logoutBtnText: { fontSize: 15, fontWeight: '700', color: colors.white },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginTop: 20,
    marginBottom: 10,
  },
  loader: { marginTop: 20 },
  emptyBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: { fontSize: 13, color: colors.textSecondary },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 8 },
  modalError: {
    backgroundColor: colors.dangerLight,
    color: colors.danger,
    fontSize: 13,
    padding: 10,
    borderRadius: radius.sm,
    marginBottom: 8,
    fontWeight: '600',
  },
  label: { fontSize: 12, fontWeight: '700', color: colors.text, marginTop: 10, marginBottom: 4 },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: colors.text,
  },
  modalButtons: { flexDirection: 'row', gap: 10, marginTop: 18 },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.sm, alignItems: 'center' },
  modalCancel: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  modalCancelText: { fontWeight: '600', color: colors.text },
  modalSave: { backgroundColor: colors.primary },
  modalSaveText: { fontWeight: '700', color: colors.white },
});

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
import { RecipeGridCard } from '../../../src/components/RecipeGridCard';
import { fetchFavorites, fetchMyRecipes, toggleFavorite } from '../../../src/recipesSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { colors, radius, shadow } from '../../../src/theme';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, loading: authLoading } = useAppSelector((state) => state.auth);
  const { myRecipes, favorites, loadingMyRecipes, loadingFavorites } = useAppSelector(
    (state) => state.recipes,
  );

  const [activeTab, setActiveTab] = useState<'mine' | 'favorites'>('mine');
  const [refreshing, setRefreshing] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);

  const load = useCallback(async () => {
    await Promise.all([
      dispatch(fetchProfile()),
      dispatch(fetchMyRecipes()),
      dispatch(fetchFavorites()),
    ]);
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

  const displayedRecipes = activeTab === 'mine' ? myRecipes : favorites;
  const loadingGrid = activeTab === 'mine' ? loadingMyRecipes : loadingFavorites;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={displayedRecipes}
        numColumns={2}
        keyExtractor={(item) => `${activeTab}-${item.id}`}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
        ListHeaderComponent={
          <View>
            {/* Banner hijau melengkung sesuai referensi */}
            <View style={styles.banner}>
              <Text style={styles.bannerTitle}>Profil Saya</Text>
              <Pressable onPress={openEditModal} style={styles.gearBtn}>
                <Ionicons name="settings-outline" size={22} color={colors.white} />
              </Pressable>
            </View>

            <View style={styles.profileBody}>
              <View style={[styles.avatar, shadow]}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              <Text style={styles.userName}>{user?.name ?? '-'}</Text>
              <Text style={styles.userEmail}>{user?.email ?? '-'}</Text>

              {/* Kartu statistik */}
              <View style={styles.statsRow}>
                <View style={[styles.statCard, shadow]}>
                  <Text style={styles.statValue}>{user?.recipe_count ?? myRecipes.length}</Text>
                  <Text style={styles.statLabel}>Resep</Text>
                </View>
                <View style={[styles.statCard, shadow]}>
                  <Text style={styles.statValue}>{user?.favorite_count ?? favorites.length}</Text>
                  <Text style={styles.statLabel}>Favorit</Text>
                </View>
              </View>

              {/* Tombol Edit Profil & Logout berdampingan */}
              <View style={styles.actionsRow}>
                <Pressable onPress={openEditModal} style={[styles.editBtn, shadow]}>
                  <Ionicons name="create-outline" size={17} color={colors.white} />
                  <Text style={styles.editBtnText}>Edit Profil</Text>
                </Pressable>

                <Pressable onPress={handleLogout} style={styles.logoutBtn}>
                  <Ionicons name="log-out-outline" size={17} color={colors.danger} />
                  <Text style={styles.logoutBtnText}>Logout</Text>
                </Pressable>
              </View>

              {/* Tab Resep Saya | Favorit */}
              <View style={styles.segmentRow}>
                <Pressable
                  onPress={() => setActiveTab('mine')}
                  style={[styles.segmentBtn, activeTab === 'mine' && styles.segmentActive]}
                >
                  <Text
                    style={[styles.segmentText, activeTab === 'mine' && styles.segmentTextActive]}
                  >
                    Resep Saya
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setActiveTab('favorites')}
                  style={[styles.segmentBtn, activeTab === 'favorites' && styles.segmentActive]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      activeTab === 'favorites' && styles.segmentTextActive,
                    ]}
                  >
                    Favorit
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.gridItem}>
            <RecipeGridCard
              recipe={item}
              onPress={() => router.push(`/(private)/recipe/${item.id}`)}
              onToggleFavorite={() =>
                dispatch(
                  toggleFavorite({ recipeId: item.id, currentlyFavorite: item.is_favorite }),
                )
              }
            />
          </View>
        )}
        ListEmptyComponent={
          loadingGrid ? (
            <ActivityIndicator size="small" color={colors.primary} style={styles.loader} />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons
                name={activeTab === 'mine' ? 'restaurant-outline' : 'heart-outline'}
                size={34}
                color={colors.textMuted}
              />
              <Text style={styles.emptyText}>
                {activeTab === 'mine'
                  ? 'Kamu belum menambahkan resep.'
                  : 'Belum ada resep yang disimpan ke favorit.'}
              </Text>
            </View>
          )
        }
      />

      <Modal visible={editVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Pengaturan Akun</Text>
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
  list: { paddingBottom: 28 },
  banner: {
    height: 112,
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 18,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  bannerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.white,
  },
  gearBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileBody: {
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: -42,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primaryLight,
    borderWidth: 4,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: { fontSize: 28, fontWeight: '800', color: colors.primaryDark },
  userName: { fontSize: 21, fontWeight: '800', color: colors.text },
  userEmail: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    width: '100%',
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    alignItems: 'center',
  },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.primaryDark },
  statLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    width: '100%',
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 11,
  },
  editBtnText: { fontSize: 14, fontWeight: '700', color: colors.white },
  logoutBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.dangerLight,
    borderWidth: 1,
    borderColor: '#FFCDD2',
    borderRadius: radius.pill,
    paddingVertical: 11,
  },
  logoutBtnText: { fontSize: 14, fontWeight: '700', color: colors.danger },
  segmentRow: {
    flexDirection: 'row',
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginTop: 18,
    marginBottom: 14,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  segmentActive: {
    borderBottomColor: colors.primary,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
  },
  segmentTextActive: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  gridRow: {
    gap: 12,
    paddingHorizontal: 16,
  },
  gridItem: {
    flex: 1,
    maxWidth: '50%',
  },
  loader: { marginTop: 24 },
  emptyBox: {
    marginHorizontal: 16,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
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
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.pill, alignItems: 'center' },
  modalCancel: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  modalCancelText: { fontWeight: '600', color: colors.text },
  modalSave: { backgroundColor: colors.primary },
  modalSaveText: { fontWeight: '700', color: colors.white },
});

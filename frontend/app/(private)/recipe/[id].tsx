import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { YoutubePlayerCard } from '../../../src/components/YoutubePlayerCard';
import { scheduleCookingReminder } from '../../../src/notifications';
import {
  deleteRecipe,
  fetchRecipeDetail,
  toggleFavorite,
} from '../../../src/recipesSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { colors, radius, shadow } from '../../../src/theme';

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = Number(id);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { currentRecipe, loadingDetail, error } = useAppSelector((state) => state.recipes);

  const [reminderModal, setReminderModal] = useState(false);
  const [minutes, setMinutes] = useState('15');
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (Number.isInteger(recipeId) && recipeId > 0) {
        dispatch(fetchRecipeDetail(recipeId));
      }
    }, [dispatch, recipeId]),
  );

  const recipe = currentRecipe?.id === recipeId ? currentRecipe : null;

  const handleToggleFavorite = () => {
    if (!recipe) return;
    dispatch(toggleFavorite({ recipeId: recipe.id, currentlyFavorite: recipe.is_favorite }));
  };

  const handleScheduleReminder = async () => {
    if (!recipe) return;
    const mins = Number(minutes);
    if (!Number.isFinite(mins) || mins < 1 || mins > 720) {
      Alert.alert('Input tidak valid', 'Masukkan durasi pengingat antara 1 sampai 720 menit.');
      return;
    }
    const result = await scheduleCookingReminder(recipe.title, mins);
    setReminderModal(false);
    Alert.alert(result.ok ? 'Pengingat Diatur' : 'Pengingat Memasak', result.message);
  };

  const performDelete = async () => {
    if (!recipe) return;
    setDeleting(true);
    const res = await dispatch(deleteRecipe(recipe.id));
    setDeleting(false);
    if (deleteRecipe.fulfilled.match(res)) {
      router.replace('/(private)/(tabs)');
    } else {
      Alert.alert(
        'Gagal menghapus',
        res.payload?.message ?? 'Terjadi kesalahan saat menghapus resep.',
      );
    }
  };

  const handleDeletePress = () => {
    if (!recipe) return;
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`Hapus resep "${recipe.title}"?`)) {
        performDelete();
      }
      return;
    }
    Alert.alert(
      'Hapus Resep',
      `Yakin ingin menghapus "${recipe.title}"? Tindakan ini tidak bisa dibatalkan.`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: performDelete },
      ],
    );
  };

  if (loadingDetail && !recipe) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={40} color={colors.danger} />
        <Text style={styles.errorText}>{error || 'Resep tidak ditemukan.'}</Text>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Kembali</Text>
        </Pressable>
      </View>
    );
  }

  const authorInitials = recipe.author.name
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      {/* Hero foto penuh + tombol kembali & favorit melayang */}
      <View style={styles.heroWrap}>
        {recipe.photo_url ? (
          <Image source={{ uri: recipe.photo_url }} style={styles.hero} />
        ) : (
          <View style={[styles.hero, styles.heroPlaceholder]}>
            <Ionicons name="restaurant-outline" size={50} color={colors.textMuted} />
            <Text style={styles.heroPlaceholderText}>Belum ada foto masakan</Text>
          </View>
        )}

        <View style={[styles.floatingBar, { top: Math.max(insets.top + 8, 16) }]}>
          <Pressable onPress={() => router.back()} style={styles.floatingBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.white} />
          </Pressable>
          <Pressable onPress={handleToggleFavorite} style={styles.floatingBtn}>
            <Ionicons
              name={recipe.is_favorite ? 'heart' : 'heart-outline'}
              size={22}
              color={recipe.is_favorite ? '#FF5252' : colors.white}
            />
          </Pressable>
        </View>
      </View>

      {/* Sheet konten melengkung */}
      <View style={styles.sheet}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{recipe.category.name}</Text>
        </View>

        <Text style={styles.title}>{recipe.title}</Text>

        <View style={styles.authorRow}>
          <View style={styles.authorAvatar}>
            <Text style={styles.authorAvatarText}>{authorInitials}</Text>
          </View>
          <Text style={styles.authorName}>{recipe.author.name}</Text>
        </View>

        {/* Strip metadata: waktu | porsi | pill Favorit */}
        <View style={styles.metaStrip}>
          <View style={styles.metaChip}>
            <Ionicons name="time-outline" size={16} color={colors.primary} />
            <Text style={styles.metaChipText}>{recipe.cook_time} mnt</Text>
          </View>
          <View style={styles.metaChip}>
            <Ionicons name="restaurant-outline" size={16} color={colors.primary} />
            <Text style={styles.metaChipText}>{recipe.servings} porsi</Text>
          </View>
          <Pressable
            onPress={handleToggleFavorite}
            style={[styles.favPill, recipe.is_favorite && styles.favPillActive]}
          >
            <Ionicons
              name={recipe.is_favorite ? 'heart' : 'heart-outline'}
              size={15}
              color={recipe.is_favorite ? colors.white : colors.primaryDark}
            />
            <Text style={[styles.favPillText, recipe.is_favorite && styles.favPillTextActive]}>
              {recipe.is_favorite ? 'Favorit' : 'Simpan'}
            </Text>
          </Pressable>
        </View>

        {recipe.description ? <Text style={styles.description}>{recipe.description}</Text> : null}

        {/* Pemutar video tutorial YouTube opsional */}
        {recipe.video_id && recipe.video_url ? (
          <YoutubePlayerCard videoId={recipe.video_id} videoUrl={recipe.video_url} />
        ) : null}

        {/* Bahan-bahan dengan ikon centang hijau */}
        <Text style={styles.sectionHeading}>Bahan-bahan</Text>
        <View style={[styles.card, shadow]}>
          {recipe.ingredients_list.map((item, idx) => (
            <View key={idx} style={styles.listRow}>
              <Ionicons
                name="checkmark-circle"
                size={19}
                color={colors.primaryBright}
                style={styles.checkIcon}
              />
              <Text style={styles.listText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Langkah Memasak */}
        <Text style={styles.sectionHeading}>Langkah Memasak</Text>
        <View style={[styles.card, shadow]}>
          {recipe.steps_list.map((step, idx) => (
            <View key={idx} style={styles.stepRow}>
              <View style={styles.stepNum}>
                <Text style={styles.stepNumText}>{idx + 1}</Text>
              </View>
              <Text style={styles.listText}>{step}</Text>
            </View>
          ))}
        </View>

        {/* Pengingat Memasak */}
        <Pressable
          onPress={() => {
            setMinutes(String(recipe.cook_time || 15));
            setReminderModal(true);
          }}
          style={[styles.reminderBtn, shadow]}
        >
          <Ionicons name="alarm-outline" size={20} color={colors.white} />
          <Text style={styles.reminderBtnText}>Atur Pengingat Memasak</Text>
        </Pressable>

        {/* Tombol Edit & Hapus khusus pemilik resep */}
        {recipe.is_owner ? (
          <View style={styles.ownerRow}>
            <Pressable
              onPress={() => router.push(`/(private)/recipe/edit/${recipe.id}`)}
              style={styles.outlineBtn}
            >
              <Ionicons name="create-outline" size={18} color={colors.text} />
              <Text style={[styles.outlineBtnText, { color: colors.text }]}>Edit Resep</Text>
            </Pressable>

            <Pressable
              onPress={handleDeletePress}
              disabled={deleting}
              style={[styles.outlineBtn, styles.deleteBtn]}
            >
              {deleting ? (
                <ActivityIndicator size="small" color={colors.danger} />
              ) : (
                <>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  <Text style={[styles.outlineBtnText, { color: colors.danger }]}>Hapus</Text>
                </>
              )}
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Modal Pengingat Memasak */}
      <Modal visible={reminderModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Atur Pengingat Memasak</Text>
            <Text style={styles.modalSub}>
              Notifikasi lokal akan muncul setelah durasi yang ditentukan.
            </Text>

            <Text style={styles.modalLabel}>Durasi (menit)</Text>
            <TextInput
              value={minutes}
              onChangeText={setMinutes}
              keyboardType="number-pad"
              placeholder="15"
              style={styles.modalInput}
            />

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setReminderModal(false)}
                style={[styles.modalBtn, styles.modalCancel]}
              >
                <Text style={styles.modalCancelText}>Batal</Text>
              </Pressable>
              <Pressable
                onPress={handleScheduleReminder}
                style={[styles.modalBtn, styles.modalConfirm]}
              >
                <Text style={styles.modalConfirmText}>Aktifkan</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 38, backgroundColor: colors.background },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    backgroundColor: colors.background,
  },
  errorText: { fontSize: 14, color: colors.danger, textAlign: 'center', fontWeight: '600' },
  backBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  backBtnText: { color: colors.white, fontWeight: '700' },
  heroWrap: {
    position: 'relative',
  },
  hero: {
    width: '100%',
    height: 270,
    backgroundColor: colors.surfaceMuted,
  },
  heroPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  heroPlaceholderText: { fontSize: 13, color: colors.textMuted },
  floatingBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  floatingBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.42)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    marginTop: -24,
    paddingHorizontal: 18,
    paddingTop: 20,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: radius.pill,
    marginBottom: 8,
  },
  categoryText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, lineHeight: 30 },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  authorAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorAvatarText: { fontSize: 11, fontWeight: '800', color: colors.primaryDark },
  authorName: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  metaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaChipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  favPill: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  favPillActive: {
    backgroundColor: colors.primary,
  },
  favPillText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  favPillTextActive: { color: colors.white },
  description: { fontSize: 14, color: colors.textSecondary, marginTop: 14, lineHeight: 22 },
  sectionHeading: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    marginTop: 22,
    marginBottom: 10,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
    gap: 11,
  },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  checkIcon: { marginTop: 1 },
  listText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 22 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: { fontSize: 12, fontWeight: '800', color: colors.primaryDark },
  reminderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 14,
    marginTop: 22,
  },
  reminderBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  ownerRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 12,
  },
  outlineBtnText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  deleteBtn: { borderColor: '#FFCDD2', backgroundColor: colors.dangerLight },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  modalSub: { fontSize: 13, color: colors.textSecondary, marginTop: 4, marginBottom: 14 },
  modalLabel: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 6 },
  modalInput: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.pill, alignItems: 'center' },
  modalCancel: { borderWidth: 1, borderColor: colors.border },
  modalCancelText: { fontWeight: '600', color: colors.text },
  modalConfirm: { backgroundColor: colors.primary },
  modalConfirmText: { fontWeight: '700', color: colors.white },
});

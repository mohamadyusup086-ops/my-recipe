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
import { Ionicons } from '@expo/vector-icons';
import { YoutubePlayerCard } from '../../../src/components/YoutubePlayerCard';
import { scheduleCookingReminder } from '../../../src/notifications';
import {
  deleteRecipe,
  fetchRecipeDetail,
  toggleFavorite,
} from '../../../src/recipesSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { colors, radius } from '../../../src/theme';

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = Number(id);
  const dispatch = useAppDispatch();
  const router = useRouter();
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
      Alert.alert('Gagal menghapus', res.payload?.message ?? 'Terjadi kesalahan saat menghapus resep.');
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
    Alert.alert('Hapus Resep', `Yakin ingin menghapus "${recipe.title}"? Tindakan ini tidak bisa dibatalkan.`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: performDelete },
    ]);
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

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      {/* Foto masakan */}
      {recipe.photo_url ? (
        <Image source={{ uri: recipe.photo_url }} style={styles.hero} />
      ) : (
        <View style={[styles.hero, styles.heroPlaceholder]}>
          <Ionicons name="restaurant-outline" size={46} color={colors.textMuted} />
          <Text style={styles.heroPlaceholderText}>Belum ada foto masakan</Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{recipe.category.name}</Text>
        </View>

        <Text style={styles.title}>{recipe.title}</Text>
        <Text style={styles.meta}>
          oleh {recipe.author.name} · {recipe.cook_time} menit · {recipe.servings} porsi
        </Text>

        {recipe.description ? <Text style={styles.description}>{recipe.description}</Text> : null}

        {/* Pemutar video tutorial YouTube opsional (disembunyikan jika tidak ada video) */}
        {recipe.video_id && recipe.video_url ? (
          <YoutubePlayerCard videoId={recipe.video_id} videoUrl={recipe.video_url} />
        ) : null}

        {/* Bahan */}
        <Text style={styles.sectionHeading}>Bahan</Text>
        <View style={styles.card}>
          {recipe.ingredients_list.map((item, idx) => (
            <View key={idx} style={styles.listRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.listText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Langkah memasak */}
        <Text style={styles.sectionHeading}>Langkah memasak</Text>
        <View style={styles.card}>
          {recipe.steps_list.map((step, idx) => (
            <View key={idx} style={styles.stepRow}>
              <View style={styles.stepNum}>
                <Text style={styles.stepNumText}>{idx + 1}</Text>
              </View>
              <Text style={styles.listText}>{step}</Text>
            </View>
          ))}
        </View>

        {/* Tombol Favorit & Pengingat */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={handleToggleFavorite}
            style={[styles.primaryBtn, recipe.is_favorite && styles.favoriteActiveBtn]}
          >
            <Ionicons
              name={recipe.is_favorite ? 'heart' : 'heart-outline'}
              size={18}
              color={colors.white}
            />
            <Text style={styles.primaryBtnText}>
              {recipe.is_favorite ? 'Tersimpan di favorit' : 'Simpan favorit'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setMinutes(String(recipe.cook_time || 15));
              setReminderModal(true);
            }}
            style={styles.outlineBtn}
          >
            <Ionicons name="alarm-outline" size={18} color={colors.primary} />
            <Text style={styles.outlineBtnText}>Atur pengingat</Text>
          </Pressable>
        </View>

        {/* Tombol Edit & Hapus khusus pemilik resep */}
        {recipe.is_owner ? (
          <View style={styles.ownerRow}>
            <Pressable
              onPress={() => router.push(`/(private)/recipe/edit/${recipe.id}`)}
              style={styles.outlineBtn}
            >
              <Ionicons name="create-outline" size={18} color={colors.text} />
              <Text style={[styles.outlineBtnText, { color: colors.text }]}>Edit</Text>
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
            <Text style={styles.modalTitle}>Atur pengingat memasak</Text>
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
  scroll: { paddingBottom: 36, backgroundColor: colors.background },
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
    borderRadius: radius.sm,
  },
  backBtnText: { color: colors.white, fontWeight: '700' },
  hero: {
    width: '100%',
    height: 230,
    backgroundColor: colors.surfaceMuted,
  },
  heroPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  heroPlaceholderText: { fontSize: 13, color: colors.textMuted },
  content: { padding: 16 },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    marginBottom: 8,
  },
  categoryText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  meta: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  description: { fontSize: 15, color: colors.text, marginTop: 12, lineHeight: 22 },
  sectionHeading: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    marginTop: 20,
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 10,
  },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bullet: { fontSize: 16, fontWeight: '800', color: colors.primary, lineHeight: 22 },
  listText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: { fontSize: 12, fontWeight: '800', color: colors.primaryDark },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 22 },
  ownerRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: 12,
  },
  favoriteActiveBtn: { backgroundColor: colors.primaryDark },
  primaryBtnText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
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
  modalCard: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 20 },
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
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.sm, alignItems: 'center' },
  modalCancel: { borderWidth: 1, borderColor: colors.border },
  modalCancelText: { fontWeight: '600', color: colors.text },
  modalConfirm: { backgroundColor: colors.primary },
  modalConfirmText: { fontWeight: '700', color: colors.white },
});

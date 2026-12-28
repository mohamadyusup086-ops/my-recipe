import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CategoryChips } from './CategoryChips';
import { pickPhotoFromCamera, pickPhotoFromGallery } from '../photoPicker';
import { colors, radius } from '../theme';
import type { Category, PickedImage, RecipePayload } from '../types';

export interface RecipeFormInitial {
  title?: string;
  description?: string | null;
  category_id?: number;
  cook_time?: number;
  servings?: number;
  ingredients?: string;
  steps?: string;
  video_url?: string | null;
  photo_url?: string | null;
}

interface Props {
  categories: Category[];
  initial?: RecipeFormInitial;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (data: {
    payload: RecipePayload;
    photo: PickedImage | null;
    removePhoto: boolean;
  }) => Promise<{ error?: string; fieldErrors?: Record<string, string> } | void>;
}

export function RecipeForm({ categories, initial, submitLabel, submitting, onSubmit }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [categoryId, setCategoryId] = useState<number | null>(
    initial?.category_id ?? categories[0]?.id ?? null,
  );
  const [cookTime, setCookTime] = useState(initial?.cook_time ? String(initial.cook_time) : '');
  const [servings, setServings] = useState(initial?.servings ? String(initial.servings) : '');
  const [ingredients, setIngredients] = useState(initial?.ingredients ?? '');
  const [steps, setSteps] = useState(initial?.steps ?? '');
  const [videoUrl, setVideoUrl] = useState(initial?.video_url ?? '');

  const [pickedPhoto, setPickedPhoto] = useState<PickedImage | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (categoryId === null && categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  const previewUri = pickedPhoto?.uri ?? (removePhoto ? null : initial?.photo_url ?? null);

  const handleCamera = async () => {
    const res = await pickPhotoFromCamera();
    if (res.error) Alert.alert('Izin Kamera', res.error);
    if (res.image) {
      setPickedPhoto(res.image);
      setRemovePhoto(false);
    }
  };

  const handleGallery = async () => {
    const res = await pickPhotoFromGallery();
    if (res.error) Alert.alert('Izin Galeri', res.error);
    if (res.image) {
      setPickedPhoto(res.image);
      setRemovePhoto(false);
    }
  };

  const handleClearPhoto = () => {
    setPickedPhoto(null);
    setRemovePhoto(true);
  };

  const handlePressSubmit = async () => {
    setFormError(null);
    const localErrors: Record<string, string> = {};

    if (title.trim().length < 3) localErrors.title = 'Nama resep minimal 3 karakter';
    if (!categoryId) localErrors.category_id = 'Pilih kategori resep';
    const cookNum = Number(cookTime);
    if (!Number.isInteger(cookNum) || cookNum < 1 || cookNum > 1440) {
      localErrors.cook_time = 'Waktu memasak harus angka 1–1440 menit';
    }
    const servNum = Number(servings);
    if (!Number.isInteger(servNum) || servNum < 1 || servNum > 100) {
      localErrors.servings = 'Jumlah porsi harus angka 1–100';
    }
    if (!ingredients.trim()) localErrors.ingredients = 'Bahan wajib diisi (satu baris per bahan)';
    if (!steps.trim()) localErrors.steps = 'Langkah memasak wajib diisi (satu baris per langkah)';

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setFormError('Periksa kembali isian formulir yang ditandai.');
      return;
    }

    setFieldErrors({});
    const result = await onSubmit({
      payload: {
        title: title.trim(),
        description: description.trim(),
        category_id: categoryId!,
        cook_time: cookNum,
        servings: servNum,
        ingredients: ingredients.trim(),
        steps: steps.trim(),
        video_url: videoUrl.trim(),
      },
      photo: pickedPhoto,
      removePhoto,
    });

    if (result?.error) setFormError(result.error);
    if (result?.fieldErrors) setFieldErrors(result.fieldErrors);
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      {formError ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={18} color={colors.danger} />
          <Text style={styles.errorBannerText}>{formError}</Text>
        </View>
      ) : null}

      {/* Pratinjau foto & tombol kamera/galeri */}
      <View style={styles.photoBox}>
        {previewUri ? (
          <Image source={{ uri: previewUri }} style={styles.photoPreview} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Ionicons name="image-outline" size={34} color={colors.textMuted} />
            <Text style={styles.photoPlaceholderText}>Pratinjau foto (kamera / galeri)</Text>
          </View>
        )}
      </View>

      <View style={styles.photoActions}>
        <Pressable onPress={handleCamera} style={styles.outlineBtn}>
          <Ionicons name="camera-outline" size={18} color={colors.primary} />
          <Text style={styles.outlineBtnText}>Kamera</Text>
        </Pressable>
        <Pressable onPress={handleGallery} style={styles.outlineBtn}>
          <Ionicons name="images-outline" size={18} color={colors.primary} />
          <Text style={styles.outlineBtnText}>Galeri</Text>
        </Pressable>
        {previewUri ? (
          <Pressable onPress={handleClearPhoto} style={[styles.outlineBtn, styles.removeBtn]}>
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
          </Pressable>
        ) : null}
      </View>

      {/* Nama resep */}
      <Text style={styles.label}>Nama resep *</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Contoh: Nasi Goreng Kampung"
        placeholderTextColor={colors.textMuted}
        style={[styles.input, fieldErrors.title && styles.inputError]}
      />
      {fieldErrors.title ? <Text style={styles.fieldError}>{fieldErrors.title}</Text> : null}

      {/* Deskripsi singkat */}
      <Text style={styles.label}>Deskripsi singkat</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Ceritakan singkat tentang masakan ini..."
        placeholderTextColor={colors.textMuted}
        multiline
        numberOfLines={2}
        style={[styles.input, styles.textAreaSmall]}
      />

      {/* Kategori */}
      <Text style={styles.label}>Kategori *</Text>
      <CategoryChips
        categories={categories}
        selectedId={categoryId}
        onSelect={setCategoryId}
        includeAll={false}
      />
      {fieldErrors.category_id ? (
        <Text style={styles.fieldError}>{fieldErrors.category_id}</Text>
      ) : null}

      {/* Waktu & Porsi */}
      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Waktu (menit) *</Text>
          <TextInput
            value={cookTime}
            onChangeText={setCookTime}
            placeholder="30"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            style={[styles.input, fieldErrors.cook_time && styles.inputError]}
          />
          {fieldErrors.cook_time ? (
            <Text style={styles.fieldError}>{fieldErrors.cook_time}</Text>
          ) : null}
        </View>
        <View style={styles.half}>
          <Text style={styles.label}>Porsi *</Text>
          <TextInput
            value={servings}
            onChangeText={setServings}
            placeholder="4"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            style={[styles.input, fieldErrors.servings && styles.inputError]}
          />
          {fieldErrors.servings ? (
            <Text style={styles.fieldError}>{fieldErrors.servings}</Text>
          ) : null}
        </View>
      </View>

      {/* Bahan */}
      <Text style={styles.label}>Bahan & takaran (satu per baris) *</Text>
      <TextInput
        value={ingredients}
        onChangeText={setIngredients}
        placeholder={'2 piring nasi putih\n2 butir telur\n3 siung bawang merah'}
        placeholderTextColor={colors.textMuted}
        multiline
        numberOfLines={5}
        style={[styles.input, styles.textArea, fieldErrors.ingredients && styles.inputError]}
      />
      {fieldErrors.ingredients ? (
        <Text style={styles.fieldError}>{fieldErrors.ingredients}</Text>
      ) : null}

      {/* Langkah memasak */}
      <Text style={styles.label}>Langkah memasak (satu per baris) *</Text>
      <TextInput
        value={steps}
        onChangeText={setSteps}
        placeholder={'Haluskan bumbu.\nTumis hingga harum.\nMasukkan nasi dan aduk rata.'}
        placeholderTextColor={colors.textMuted}
        multiline
        numberOfLines={6}
        style={[styles.input, styles.textArea, fieldErrors.steps && styles.inputError]}
      />
      {fieldErrors.steps ? <Text style={styles.fieldError}>{fieldErrors.steps}</Text> : null}

      {/* Tautan video YouTube opsional */}
      <Text style={styles.label}>Tautan video YouTube (opsional)</Text>
      <TextInput
        value={videoUrl}
        onChangeText={setVideoUrl}
        placeholder="https://youtu.be/... atau https://youtube.com/watch?v=..."
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        style={[styles.input, fieldErrors.video_url && styles.inputError]}
      />
      {fieldErrors.video_url ? (
        <Text style={styles.fieldError}>{fieldErrors.video_url}</Text>
      ) : null}

      <Pressable
        onPress={handlePressSubmit}
        disabled={submitting}
        style={[styles.submitBtn, submitting && styles.submitDisabled]}
      >
        {submitting ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={styles.submitText}>{submitLabel}</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerLight,
    borderRadius: radius.sm,
    padding: 12,
    marginBottom: 14,
  },
  errorBannerText: {
    flex: 1,
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  photoBox: {
    height: 180,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  photoPreview: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoPlaceholderText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    marginBottom: 8,
  },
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
    paddingVertical: 10,
  },
  outlineBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  removeBtn: {
    flex: 0,
    paddingHorizontal: 14,
    borderColor: '#FFCDD2',
    backgroundColor: colors.dangerLight,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
  },
  inputError: {
    borderColor: colors.danger,
  },
  textAreaSmall: {
    minHeight: 68,
    textAlignVertical: 'top',
  },
  textArea: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
  fieldError: {
    fontSize: 12,
    color: colors.danger,
    marginTop: 4,
  },
  submitBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 22,
  },
  submitDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

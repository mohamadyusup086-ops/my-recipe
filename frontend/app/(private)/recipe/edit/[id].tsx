import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { RecipeForm } from '../../../../src/components/RecipeForm';
import { fetchCategories, fetchRecipeDetail, updateRecipe } from '../../../../src/recipesSlice';
import { useAppDispatch, useAppSelector } from '../../../../src/store';
import { colors } from '../../../../src/theme';

export default function EditRecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = Number(id);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { categories, currentRecipe, loadingDetail, submitting } = useAppSelector(
    (state) => state.recipes,
  );

  useEffect(() => {
    if (categories.length === 0) dispatch(fetchCategories());
    if (Number.isInteger(recipeId) && recipeId > 0 && currentRecipe?.id !== recipeId) {
      dispatch(fetchRecipeDetail(recipeId));
    }
  }, [dispatch, categories.length, recipeId, currentRecipe?.id]);

  const recipe = currentRecipe?.id === recipeId ? currentRecipe : null;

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
        <Text style={styles.error}>Resep tidak ditemukan.</Text>
      </View>
    );
  }

  return (
    <RecipeForm
      categories={categories}
      initial={{
        title: recipe.title,
        description: recipe.description,
        category_id: recipe.category.id,
        cook_time: recipe.cook_time,
        servings: recipe.servings,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
        video_url: recipe.video_url,
        photo_url: recipe.photo_url,
      }}
      submitLabel="Simpan perubahan"
      submitting={submitting}
      onSubmit={async ({ payload, photo, removePhoto }) => {
        const res = await dispatch(updateRecipe({ id: recipe.id, payload, photo, removePhoto }));
        if (updateRecipe.fulfilled.match(res)) {
          router.back();
          return;
        }
        return {
          error: res.payload?.message ?? 'Gagal menyimpan perubahan.',
          fieldErrors: res.payload?.errors,
        };
      }}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '600',
  },
});

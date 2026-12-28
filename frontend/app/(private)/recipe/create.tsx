import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { RecipeForm } from '../../../src/components/RecipeForm';
import { createRecipe, fetchCategories } from '../../../src/recipesSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';

export default function CreateRecipeScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { categories, submitting } = useAppSelector((state) => state.recipes);

  useEffect(() => {
    if (categories.length === 0) dispatch(fetchCategories());
  }, [dispatch, categories.length]);

  return (
    <RecipeForm
      categories={categories}
      submitLabel="Publikasikan resep"
      submitting={submitting}
      onSubmit={async ({ payload, photo }) => {
        const res = await dispatch(createRecipe({ payload, photo }));
        if (createRecipe.fulfilled.match(res)) {
          router.replace(`/(private)/recipe/${res.payload.id}`);
          return;
        }
        return {
          error: res.payload?.message ?? 'Gagal menambahkan resep.',
          fieldErrors: res.payload?.errors,
        };
      }}
    />
  );
}

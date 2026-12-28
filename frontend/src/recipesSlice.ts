import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ApiError, categoriesApi, extractErrorMessage, favoritesApi, recipesApi } from './api';
import { logoutUser } from './authSlice';
import type {
  ApiErrorData,
  Category,
  PickedImage,
  Recipe,
  RecipeDetail,
  RecipePayload,
} from './types';

interface RecipesState {
  categories: Category[];
  recipes: Recipe[];
  myRecipes: Recipe[];
  favorites: Recipe[];
  currentRecipe: RecipeDetail | null;
  loadingList: boolean;
  loadingMyRecipes: boolean;
  loadingFavorites: boolean;
  loadingDetail: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: RecipesState = {
  categories: [],
  recipes: [],
  myRecipes: [],
  favorites: [],
  currentRecipe: null,
  loadingList: false,
  loadingMyRecipes: false,
  loadingFavorites: false,
  loadingDetail: false,
  submitting: false,
  error: null,
};

function toRejectPayload(err: unknown): ApiErrorData {
  if (err instanceof ApiError) return { message: err.message, errors: err.errors };
  return { message: extractErrorMessage(err) };
}

export const fetchCategories = createAsyncThunk<Category[], void, { rejectValue: ApiErrorData }>(
  'recipes/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const res = await categoriesApi.list();
      return res.data;
    } catch (err) {
      return rejectWithValue(toRejectPayload(err));
    }
  },
);

export const fetchRecipes = createAsyncThunk<
  Recipe[],
  { q?: string; category_id?: number | null } | undefined,
  { rejectValue: ApiErrorData }
>('recipes/fetchRecipes', async (params, { rejectWithValue }) => {
  try {
    const res = await recipesApi.list({ q: params?.q, category_id: params?.category_id, limit: 50 });
    return res.data;
  } catch (err) {
    return rejectWithValue(toRejectPayload(err));
  }
});

export const fetchMyRecipes = createAsyncThunk<Recipe[], void, { rejectValue: ApiErrorData }>(
  'recipes/fetchMyRecipes',
  async (_, { rejectWithValue }) => {
    try {
      const res = await recipesApi.list({ mine: true, limit: 50 });
      return res.data;
    } catch (err) {
      return rejectWithValue(toRejectPayload(err));
    }
  },
);

export const fetchFavorites = createAsyncThunk<Recipe[], void, { rejectValue: ApiErrorData }>(
  'recipes/fetchFavorites',
  async (_, { rejectWithValue }) => {
    try {
      const res = await favoritesApi.list();
      return res.data;
    } catch (err) {
      return rejectWithValue(toRejectPayload(err));
    }
  },
);

export const fetchRecipeDetail = createAsyncThunk<RecipeDetail, number, { rejectValue: ApiErrorData }>(
  'recipes/fetchDetail',
  async (id, { rejectWithValue }) => {
    try {
      const res = await recipesApi.detail(id);
      return res.data;
    } catch (err) {
      return rejectWithValue(toRejectPayload(err));
    }
  },
);

export const createRecipe = createAsyncThunk<
  RecipeDetail,
  { payload: RecipePayload; photo?: PickedImage | null },
  { rejectValue: ApiErrorData }
>('recipes/create', async ({ payload, photo }, { rejectWithValue }) => {
  try {
    const created = await recipesApi.create(payload);
    if (photo) {
      const withPhoto = await recipesApi.uploadPhoto(created.data.id, photo);
      return withPhoto.data;
    }
    return created.data;
  } catch (err) {
    return rejectWithValue(toRejectPayload(err));
  }
});

export const updateRecipe = createAsyncThunk<
  RecipeDetail,
  { id: number; payload: Partial<RecipePayload>; photo?: PickedImage | null; removePhoto?: boolean },
  { rejectValue: ApiErrorData }
>('recipes/update', async ({ id, payload, photo, removePhoto }, { rejectWithValue }) => {
  try {
    let latest = (await recipesApi.update(id, payload)).data;
    if (photo) {
      latest = (await recipesApi.uploadPhoto(id, photo)).data;
    } else if (removePhoto && latest.photo_name) {
      latest = (await recipesApi.deletePhoto(id)).data;
    }
    return latest;
  } catch (err) {
    return rejectWithValue(toRejectPayload(err));
  }
});

export const deleteRecipe = createAsyncThunk<number, number, { rejectValue: ApiErrorData }>(
  'recipes/delete',
  async (id, { rejectWithValue }) => {
    try {
      await recipesApi.remove(id);
      return id;
    } catch (err) {
      return rejectWithValue(toRejectPayload(err));
    }
  },
);

export const toggleFavorite = createAsyncThunk<
  { recipeId: number; isFavorite: boolean },
  { recipeId: number; currentlyFavorite: boolean },
  { rejectValue: ApiErrorData }
>('recipes/toggleFavorite', async ({ recipeId, currentlyFavorite }, { rejectWithValue }) => {
  try {
    if (currentlyFavorite) {
      await favoritesApi.remove(recipeId);
      return { recipeId, isFavorite: false };
    }
    await favoritesApi.add(recipeId);
    return { recipeId, isFavorite: true };
  } catch (err) {
    return rejectWithValue(toRejectPayload(err));
  }
});

function syncFavoriteFlag(list: Recipe[], recipeId: number, isFavorite: boolean) {
  for (const item of list) {
    if (item.id === recipeId) item.is_favorite = isFavorite;
  }
}

const recipesSlice = createSlice({
  name: 'recipes',
  initialState,
  reducers: {
    clearCurrentRecipe(state) {
      state.currentRecipe = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      .addCase(fetchRecipes.pending, (state) => {
        state.loadingList = true;
        state.error = null;
      })
      .addCase(fetchRecipes.fulfilled, (state, action) => {
        state.loadingList = false;
        state.recipes = action.payload;
      })
      .addCase(fetchRecipes.rejected, (state, action) => {
        state.loadingList = false;
        state.error = action.payload?.message ?? 'Gagal memuat resep';
      })
      .addCase(fetchMyRecipes.pending, (state) => {
        state.loadingMyRecipes = true;
      })
      .addCase(fetchMyRecipes.fulfilled, (state, action) => {
        state.loadingMyRecipes = false;
        state.myRecipes = action.payload;
      })
      .addCase(fetchMyRecipes.rejected, (state) => {
        state.loadingMyRecipes = false;
      })
      .addCase(fetchFavorites.pending, (state) => {
        state.loadingFavorites = true;
        state.error = null;
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.loadingFavorites = false;
        state.favorites = action.payload;
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.loadingFavorites = false;
        state.error = action.payload?.message ?? 'Gagal memuat favorit';
      })
      .addCase(fetchRecipeDetail.pending, (state) => {
        state.loadingDetail = true;
        state.error = null;
      })
      .addCase(fetchRecipeDetail.fulfilled, (state, action) => {
        state.loadingDetail = false;
        state.currentRecipe = action.payload;
      })
      .addCase(fetchRecipeDetail.rejected, (state, action) => {
        state.loadingDetail = false;
        state.error = action.payload?.message ?? 'Gagal memuat detail resep';
      })
      .addCase(createRecipe.pending, (state) => {
        state.submitting = true;
      })
      .addCase(createRecipe.fulfilled, (state, action) => {
        state.submitting = false;
        state.recipes = [action.payload, ...state.recipes];
        state.myRecipes = [action.payload, ...state.myRecipes];
        state.currentRecipe = action.payload;
      })
      .addCase(createRecipe.rejected, (state) => {
        state.submitting = false;
      })
      .addCase(updateRecipe.pending, (state) => {
        state.submitting = true;
      })
      .addCase(updateRecipe.fulfilled, (state, action) => {
        state.submitting = false;
        const updated = action.payload;
        state.currentRecipe = updated;
        state.recipes = state.recipes.map((r) => (r.id === updated.id ? updated : r));
        state.myRecipes = state.myRecipes.map((r) => (r.id === updated.id ? updated : r));
        state.favorites = state.favorites.map((r) => (r.id === updated.id ? updated : r));
      })
      .addCase(updateRecipe.rejected, (state) => {
        state.submitting = false;
      })
      .addCase(deleteRecipe.fulfilled, (state, action) => {
        const id = action.payload;
        state.recipes = state.recipes.filter((r) => r.id !== id);
        state.myRecipes = state.myRecipes.filter((r) => r.id !== id);
        state.favorites = state.favorites.filter((r) => r.id !== id);
        if (state.currentRecipe?.id === id) state.currentRecipe = null;
      })
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        const { recipeId, isFavorite } = action.payload;
        syncFavoriteFlag(state.recipes, recipeId, isFavorite);
        syncFavoriteFlag(state.myRecipes, recipeId, isFavorite);
        if (state.currentRecipe?.id === recipeId) {
          state.currentRecipe.is_favorite = isFavorite;
        }
        if (!isFavorite) {
          state.favorites = state.favorites.filter((r) => r.id !== recipeId);
        }
      })
      .addCase(logoutUser.fulfilled, () => initialState);
  },
});

export const { clearCurrentRecipe } = recipesSlice.actions;
export default recipesSlice.reducer;

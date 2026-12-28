import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CategoryChips } from '../../../src/components/CategoryChips';
import { RecipeCard } from '../../../src/components/RecipeCard';
import { fetchCategories, fetchRecipes, toggleFavorite } from '../../../src/recipesSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { colors, radius, shadow } from '../../../src/theme';

export default function ExploreScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { categories, recipes, loadingList, error } = useAppSelector((state) => state.recipes);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    await Promise.all([
      dispatch(fetchCategories()),
      dispatch(fetchRecipes({ q: query, category_id: selectedCategory })),
    ]);
  }, [dispatch, query, selectedCategory]);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchRecipes({ q: query, category_id: selectedCategory }));
    }, 250);
    return () => clearTimeout(timer);
  }, [dispatch, query, selectedCategory]);

  useEffect(() => {
    if (categories.length === 0) dispatch(fetchCategories());
  }, [dispatch, categories.length]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={recipes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.heading}>Jelajahi Resep</Text>
            <View style={[styles.searchBox, shadow]}>
              <Ionicons name="search" size={19} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Cari resep atau bahan..."
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
                returnKeyType="search"
              />
              {query ? (
                <Pressable onPress={() => setQuery('')}>
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>

            <CategoryChips
              categories={categories}
              selectedId={selectedCategory}
              onSelect={setSelectedCategory}
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => router.push(`/(private)/recipe/${item.id}`)}
            onToggleFavorite={() =>
              dispatch(toggleFavorite({ recipeId: item.id, currentlyFavorite: item.is_favorite }))
            }
          />
        )}
        ListEmptyComponent={
          loadingList ? (
            <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="search-outline" size={40} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>Resep tidak ditemukan</Text>
              <Text style={styles.emptySub}>Coba kata kunci lain atau pilih kategori Semua.</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, paddingBottom: 28 },
  header: { marginBottom: 14 },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 11,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.text, padding: 0 },
  errorText: { color: colors.danger, fontSize: 13, marginTop: 8, fontWeight: '600' },
  loader: { marginTop: 36 },
  emptyBox: { alignItems: 'center', paddingVertical: 44, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  emptySub: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
});

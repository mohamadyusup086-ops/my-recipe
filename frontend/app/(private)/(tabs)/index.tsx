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
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CategoryChips } from '../../../src/components/CategoryChips';
import { RecipeCard } from '../../../src/components/RecipeCard';
import { fetchCategories, fetchRecipes } from '../../../src/recipesSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { colors, radius } from '../../../src/theme';

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const { categories, recipes, loadingList, error } = useAppSelector((state) => state.recipes);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(
    async (qText = query, catId = selectedCategory) => {
      await Promise.all([
        dispatch(fetchCategories()),
        dispatch(fetchRecipes({ q: qText, category_id: catId })),
      ]);
    },
    [dispatch, query, selectedCategory],
  );

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchRecipes({ q: query, category_id: selectedCategory }));
    }, 300);
    return () => clearTimeout(timer);
  }, [dispatch, query, selectedCategory]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={recipes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.greeting}>Halo, {user?.name ?? 'Chef'}</Text>
            <Text style={styles.heading}>Temukan resep</Text>

            <View style={styles.searchBox}>
              <Ionicons name="search" size={18} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Cari resep..."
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

            <Text style={styles.sectionTitle}>Resep terbaru komunitas</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
                <Pressable onPress={() => loadData()} style={styles.retryBtn}>
                  <Text style={styles.retryText}>Coba lagi</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => router.push(`/(private)/recipe/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          loadingList ? (
            <ActivityIndicator size="large" color={colors.primary} style={styles.emptyLoader} />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="book-outline" size={38} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>Belum ada resep</Text>
              <Text style={styles.emptySub}>
                {query || selectedCategory
                  ? 'Tidak ada resep yang cocok dengan pencarian atau kategori ini.'
                  : 'Mulai tambahkan resep pertamamu lewat tombol Tambah (+).'}
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: 16,
    paddingBottom: 24,
  },
  header: {
    marginBottom: 8,
  },
  greeting: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    padding: 0,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginTop: 14,
    marginBottom: 6,
  },
  errorBox: {
    backgroundColor: colors.dangerLight,
    borderRadius: radius.sm,
    padding: 12,
    marginTop: 8,
    gap: 8,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  retryBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.danger,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.sm,
  },
  retryText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  emptyLoader: {
    marginTop: 36,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  emptySub: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

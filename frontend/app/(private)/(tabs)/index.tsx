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
import { RecipeGridCard } from '../../../src/components/RecipeGridCard';
import { fetchCategories, fetchRecipes, toggleFavorite } from '../../../src/recipesSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { colors, radius, shadow } from '../../../src/theme';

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

  const initials = (user?.name ?? 'U')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={recipes}
        numColumns={2}
        keyExtractor={(item) => String(item.id)}
        columnWrapperStyle={styles.gridRow}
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
            <View style={styles.topRow}>
              <View style={styles.topText}>
                <Text style={styles.greeting}>Halo, {user?.name ?? 'Chef'} 👋</Text>
                <Text style={styles.subtitle}>Temukan resep lezat favoritmu!</Text>
              </View>
              <Pressable
                onPress={() => router.push('/(private)/(tabs)/profile')}
                style={[styles.avatar, shadow]}
              >
                <Text style={styles.avatarText}>{initials}</Text>
              </Pressable>
            </View>

            <View style={[styles.searchBox, shadow]}>
              <Ionicons name="search" size={19} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Cari resep favoritmu..."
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
              variant="circle"
            />

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Resep Terbaru</Text>
              <Pressable onPress={() => router.push('/(private)/(tabs)/explore')}>
                <Text style={styles.seeAllText}>Lihat Semua ›</Text>
              </Pressable>
            </View>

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
          loadingList ? (
            <ActivityIndicator size="large" color={colors.primary} style={styles.emptyLoader} />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="book-outline" size={40} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>Belum ada resep</Text>
              <Text style={styles.emptySub}>
                {query || selectedCategory
                  ? 'Tidak ada resep yang cocok dengan pencarian atau kategori ini.'
                  : 'Mulai tambahkan resep pertamamu lewat tombol + hijau di bawah.'}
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
    paddingBottom: 28,
  },
  gridRow: {
    gap: 12,
  },
  gridItem: {
    flex: 1,
    maxWidth: '50%',
  },
  header: {
    marginBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  topText: {
    flex: 1,
    paddingRight: 12,
  },
  greeting: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primaryDark,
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
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    padding: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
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
    paddingVertical: 44,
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

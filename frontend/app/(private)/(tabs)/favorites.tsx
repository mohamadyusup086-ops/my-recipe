import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RecipeCard } from '../../../src/components/RecipeCard';
import { fetchFavorites, toggleFavorite } from '../../../src/recipesSlice';
import { useAppDispatch, useAppSelector } from '../../../src/store';
import { colors } from '../../../src/theme';

export default function FavoritesScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { favorites, loadingFavorites, error } = useAppSelector((state) => state.recipes);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    await dispatch(fetchFavorites());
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

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.heading}>Favorit</Text>
            <Text style={styles.subtitle}>Resep yang kamu simpan.</Text>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => router.push(`/(private)/recipe/${item.id}`)}
            actionLabel="Hapus"
            onActionPress={() =>
              dispatch(toggleFavorite({ recipeId: item.id, currentlyFavorite: true }))
            }
          />
        )}
        ListEmptyComponent={
          loadingFavorites ? (
            <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="heart-outline" size={40} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>Belum ada resep favorit</Text>
              <Text style={styles.emptySub}>
                Buka detail resep lalu tekan tombol Simpan favorit untuk menyimpannya di sini.
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, paddingBottom: 24 },
  header: { marginBottom: 14 },
  heading: { fontSize: 24, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  errorText: { color: colors.danger, fontSize: 13, marginTop: 8, fontWeight: '600' },
  loader: { marginTop: 36 },
  emptyBox: { alignItems: 'center', paddingVertical: 44, paddingHorizontal: 20, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  emptySub: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
});

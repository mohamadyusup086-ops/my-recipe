import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import type { Recipe } from '../types';

interface Props {
  recipe: Recipe;
  onPress: () => void;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function RecipeCard({ recipe, onPress, actionLabel, onActionPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {recipe.photo_url ? (
        <Image source={{ uri: recipe.photo_url }} style={styles.thumb} />
      ) : (
        <View style={[styles.thumb, styles.thumbPlaceholder]}>
          <Ionicons name="restaurant-outline" size={26} color={colors.textMuted} />
        </View>
      )}

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {recipe.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          oleh {recipe.author.name} · {recipe.cook_time} menit
        </Text>
        <View style={styles.badges}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{recipe.category.name}</Text>
          </View>
          {recipe.video_id ? (
            <View style={styles.videoBadge}>
              <Ionicons name="logo-youtube" size={12} color={colors.danger} />
              <Text style={styles.videoText}>Video</Text>
            </View>
          ) : null}
        </View>
      </View>

      {actionLabel && onActionPress ? (
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            onActionPress();
          }}
          style={styles.actionBtn}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : (
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 10,
    gap: 12,
  },
  pressed: {
    opacity: 0.85,
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  thumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  meta: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  categoryBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  videoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.dangerLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  videoText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.danger,
  },
  actionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.danger,
  },
});

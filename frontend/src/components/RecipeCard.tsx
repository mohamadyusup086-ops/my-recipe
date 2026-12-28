// Kartu resep horizontal untuk Jelajahi & Favorit.
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow } from '../theme';
import type { Recipe } from '../types';

interface Props {
  recipe: Recipe;
  onPress: () => void;
  actionLabel?: string;
  onActionPress?: () => void;
  onToggleFavorite?: () => void;
}

export function RecipeCard({
  recipe,
  onPress,
  actionLabel,
  onActionPress,
  onToggleFavorite,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, shadow, pressed && styles.pressed]}
    >
      <View style={styles.thumbWrap}>
        {recipe.photo_url ? (
          <Image source={{ uri: recipe.photo_url }} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, styles.thumbPlaceholder]}>
            <Ionicons name="restaurant-outline" size={26} color={colors.textMuted} />
          </View>
        )}
        {onToggleFavorite ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            style={styles.heartBadge}
          >
            <Ionicons
              name={recipe.is_favorite ? 'heart' : 'heart-outline'}
              size={14}
              color={recipe.is_favorite ? colors.danger : colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {recipe.title}
        </Text>
        <View style={styles.metaRow}>
          <Ionicons name="person-circle-outline" size={14} color={colors.textMuted} />
          <Text style={styles.meta} numberOfLines={1}>
            {recipe.author.name}
          </Text>
        </View>
        <View style={styles.badges}>
          <View style={styles.timeRow}>
            <Ionicons name="time-outline" size={13} color={colors.primary} />
            <Text style={styles.timeText}>{recipe.cook_time} mnt</Text>
          </View>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{recipe.category.name}</Text>
          </View>
          {recipe.video_id ? (
            <View style={styles.videoBadge}>
              <Ionicons name="logo-youtube" size={11} color={colors.danger} />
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
          <Ionicons name="trash-outline" size={14} color={colors.danger} />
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
    padding: 10,
    marginBottom: 12,
    gap: 12,
  },
  pressed: {
    opacity: 0.9,
  },
  thumbWrap: {
    position: 'relative',
  },
  thumb: {
    width: 78,
    height: 78,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  thumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  meta: {
    fontSize: 12,
    color: colors.textSecondary,
    flex: 1,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryDark,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: '#FFCDD2',
    backgroundColor: colors.dangerLight,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.danger,
  },
});

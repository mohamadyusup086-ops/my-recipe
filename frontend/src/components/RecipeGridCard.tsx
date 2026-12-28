// Kartu resep 2 kolom untuk Beranda dan Profil (mengikuti gaya referensi).
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow } from '../theme';
import type { Recipe } from '../types';

interface Props {
  recipe: Recipe;
  onPress: () => void;
  onToggleFavorite?: () => void;
}

export function RecipeGridCard({ recipe, onPress, onToggleFavorite }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, shadow, pressed && styles.pressed]}
    >
      <View style={styles.imageWrap}>
        {recipe.photo_url ? (
          <Image source={{ uri: recipe.photo_url }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Ionicons name="restaurant-outline" size={32} color={colors.textMuted} />
          </View>
        )}

        {onToggleFavorite ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            style={styles.heartBtn}
          >
            <Ionicons
              name={recipe.is_favorite ? 'heart' : 'heart-outline'}
              size={16}
              color={recipe.is_favorite ? colors.danger : colors.textSecondary}
            />
          </Pressable>
        ) : null}

        {recipe.video_id ? (
          <View style={styles.videoPill}>
            <Ionicons name="logo-youtube" size={11} color={colors.white} />
            <Text style={styles.videoPillText}>Video</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.title}
        </Text>
        <View style={styles.metaRow}>
          <Ionicons name="person-circle-outline" size={14} color={colors.textMuted} />
          <Text style={styles.metaText} numberOfLines={1}>
            {recipe.author.name}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={13} color={colors.primary} />
          <Text style={styles.timeText}>{recipe.cook_time} mnt</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: 12,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  imageWrap: {
    position: 'relative',
    width: '100%',
    height: 120,
    backgroundColor: colors.surfaceMuted,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoPill: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(211,47,47,0.9)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  videoPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.white,
  },
  body: {
    padding: 10,
    gap: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 19,
    minHeight: 38,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryDark,
  },
});

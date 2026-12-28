// Kategori resep: mendukung gaya chip pill (Jelajahi/Form) dan gaya ikon bulat (Beranda).
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import type { Category } from '../types';

interface Props {
  categories: Category[];
  selectedId: number | null;
  onSelect: (id: number | null) => void;
  includeAll?: boolean;
  variant?: 'pill' | 'circle';
}

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function iconForCategory(name: string): { icon: IconName; bg: string; tint: string } {
  const lower = name.toLowerCase();
  if (lower.includes('utama')) return { icon: 'restaurant', bg: '#E8F5E9', tint: '#2E7D32' };
  if (lower.includes('sarapan')) return { icon: 'sunny', bg: '#FFF8E1', tint: '#F57F17' };
  if (lower.includes('sup') || lower.includes('soto'))
    return { icon: 'flame', bg: '#FBE9E7', tint: '#D84315' };
  if (lower.includes('camilan')) return { icon: 'fast-food', bg: '#FFF3E0', tint: '#EF6C00' };
  if (lower.includes('kue') || lower.includes('dessert'))
    return { icon: 'ice-cream', bg: '#FCE4EC', tint: '#C2185B' };
  if (lower.includes('minuman')) return { icon: 'cafe', bg: '#E1F5FE', tint: '#0277BD' };
  if (lower.includes('keluarga')) return { icon: 'heart', bg: '#F3E5F5', tint: '#7B1FA2' };
  return { icon: 'grid', bg: '#ECEFF1', tint: '#455A64' };
}

export function CategoryChips({
  categories,
  selectedId,
  onSelect,
  includeAll = true,
  variant = 'pill',
}: Props) {
  if (variant === 'circle') {
    const items: Array<{ id: number | null; name: string; icon: IconName; bg: string; tint: string }> =
      [
        ...(includeAll
          ? [{ id: null, name: 'Semua', icon: 'apps' as IconName, bg: '#E8F5E9', tint: '#2E7D32' }]
          : []),
        ...categories.map((cat) => ({
          id: cat.id,
          name: cat.name,
          ...iconForCategory(cat.name),
        })),
      ];

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.circleRow}
      >
        {items.map((item) => {
          const active = selectedId === item.id;
          return (
            <Pressable
              key={item.id === null ? 'all' : String(item.id)}
              onPress={() => onSelect(item.id)}
              style={styles.circleItem}
            >
              <View
                style={[
                  styles.circleIcon,
                  { backgroundColor: active ? colors.primary : item.bg },
                  active && styles.circleIconActive,
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={22}
                  color={active ? colors.white : item.tint}
                />
              </View>
              <Text
                style={[styles.circleLabel, active && styles.circleLabelActive]}
                numberOfLines={2}
              >
                {item.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {includeAll ? (
        <Pressable
          onPress={() => onSelect(null)}
          style={[styles.chip, selectedId === null && styles.chipActive]}
        >
          <Text style={[styles.chipText, selectedId === null && styles.chipTextActive]}>Semua</Text>
        </Pressable>
      ) : null}

      {categories.map((cat) => {
        const active = selectedId === cat.id;
        return (
          <Pressable
            key={cat.id}
            onPress={() => onSelect(cat.id)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat.name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.white,
  },
  circleRow: {
    gap: 12,
    paddingVertical: 6,
  },
  circleItem: {
    width: 68,
    alignItems: 'center',
    gap: 6,
  },
  circleIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  circleIconActive: {
    borderColor: colors.primaryDark,
  },
  circleLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 14,
  },
  circleLabelActive: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
});

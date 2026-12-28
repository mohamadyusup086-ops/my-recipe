import { Stack } from 'expo-router';
import { colors } from '../../src/theme';

export default function PrivateLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text, fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="recipe/create" options={{ title: 'Tambah Resep' }} />
      <Stack.Screen name="recipe/[id]" options={{ title: 'Detail Resep' }} />
      <Stack.Screen name="recipe/edit/[id]" options={{ title: 'Edit Resep' }} />
    </Stack>
  );
}

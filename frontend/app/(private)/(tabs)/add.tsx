import { Redirect } from 'expo-router';

// Tab Tambah langsung diarahkan ke halaman Tambah Resep melalui tabPress listener.
export default function AddTabPlaceholder() {
  return <Redirect href="/(private)/recipe/create" />;
}

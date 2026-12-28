// Fitur mobile multimedia: mengambil foto dari kamera atau galeri dengan expo-image-picker.
// Menangani penolakan izin dan pembatalan oleh pengguna dengan pesan yang jelas.
import * as ImagePicker from 'expo-image-picker';
import type { PickedImage } from './types';

export interface PhotoPickResult {
  image: PickedImage | null;
  cancelled?: boolean;
  error?: string;
}

function toPickedImage(asset: ImagePicker.ImagePickerAsset): PickedImage {
  const mime = asset.mimeType || 'image/jpeg';
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const name = asset.fileName || `recipe-${Date.now()}.${ext}`;
  return { uri: asset.uri, name, type: mime };
}

export async function pickPhotoFromGallery(): Promise<PhotoPickResult> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    return {
      image: null,
      error:
        'Izin galeri ditolak. Aktifkan izin akses foto di pengaturan perangkat agar dapat memilih foto resep.',
    };
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.75,
  });

  if (result.canceled || !result.assets?.length) {
    return { image: null, cancelled: true };
  }

  return { image: toPickedImage(result.assets[0]) };
}

export async function pickPhotoFromCamera(): Promise<PhotoPickResult> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    return {
      image: null,
      error:
        'Izin kamera ditolak. Aktifkan izin kamera di pengaturan perangkat agar dapat memotret resep.',
    };
  }

  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.75,
  });

  if (result.canceled || !result.assets?.length) {
    return { image: null, cancelled: true };
  }

  return { image: toPickedImage(result.assets[0]) };
}

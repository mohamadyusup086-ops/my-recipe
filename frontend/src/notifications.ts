// Pengingat memasak menggunakan expo-notifications (local notification).
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export interface ReminderResult {
  ok: boolean;
  message: string;
}

export async function scheduleCookingReminder(
  recipeTitle: string,
  minutes: number,
): Promise<ReminderResult> {
  if (Platform.OS === 'web') {
    return {
      ok: false,
      message: 'Notifikasi lokal hanya didukung pada perangkat/emulator Android atau iOS.',
    };
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('cooking-reminders', {
      name: 'Pengingat Memasak',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
    });
  }

  const current = await Notifications.getPermissionsAsync();
  let status = current.status;
  if (status !== 'granted') {
    const req = await Notifications.requestPermissionsAsync();
    status = req.status;
  }

  if (status !== 'granted') {
    return {
      ok: false,
      message:
        'Izin notifikasi ditolak. Aktifkan izin notifikasi My Recipe di pengaturan perangkat untuk menggunakan pengingat memasak.',
    };
  }

  const seconds = Math.max(10, Math.round(minutes * 60));
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Pengingat Memasak — My Recipe',
      body: `Waktunya mengecek masakan: ${recipeTitle}`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      channelId: Platform.OS === 'android' ? 'cooking-reminders' : undefined,
    },
  });

  return {
    ok: true,
    message: `Pengingat memasak diatur untuk ${minutes} menit dari sekarang.`,
  };
}

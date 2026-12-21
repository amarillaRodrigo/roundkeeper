import * as Notifications from "expo-notifications";
import { LogBox } from "react-native";

import {
  filterFutureNotifications,
  type AlertSound,
  type NotificationScheduleItem,
} from "./notificationSchedule";
import {
  BELL_SOUND_FILE,
  TEN_SECONDS_SOUND_FILE,
  installNotificationSounds,
} from "./notificationSounds";

const SESSION_ALERT_FLAG = "roundkeeperSessionNotification";

const CUSTOM_SOUND_FILES: Record<Exclude<AlertSound, "default">, string> = {
  bell: BELL_SOUND_FILE,
  ten_seconds: TEN_SECONDS_SOUND_FILE,
};

const TEST_BODIES: Record<AlertSound, string> = {
  bell: "Prueba de campana de inicio de round",
  ten_seconds: "Prueba de matraca de últimos 10 segundos",
  default: "Aviso sonoro de prueba",
};

// En Expo Go los audios propios no están en el bundle principal y
// expo-notifications registra ese aviso aunque iOS sí los encuentre en
// Library/Sounds; se silencia solo ese mensaje para evitar el overlay rojo.
LogBox.ignoreLogs(["expo-notifications: Custom sound"]);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function hasAudiblePermission(response: Notifications.NotificationPermissionsStatus): boolean {
  if (!response.granted) return false;
  if (
    response.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL ||
    response.ios?.status === Notifications.IosAuthorizationStatus.DENIED
  ) {
    return false;
  }
  return true;
}

function resolveAlertSound(sound: AlertSound, customSoundsAvailable: boolean): string {
  if (sound === "default" || !customSoundsAvailable) return "default";
  return CUSTOM_SOUND_FILES[sound];
}

export async function getNotificationPermission(): Promise<boolean> {
  const response = await Notifications.getPermissionsAsync();
  return hasAudiblePermission(response);
}

export async function requestNotificationPermission(): Promise<boolean> {
  const existing = await Notifications.getPermissionsAsync();
  if (hasAudiblePermission(existing)) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return hasAudiblePermission(requested);
}

export async function cancelWorkoutNotifications(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const workoutAlerts = scheduled.filter(
    (request) => request.content.data?.[SESSION_ALERT_FLAG] === true,
  );
  await Promise.all(
    workoutAlerts.map((request) =>
      Notifications.cancelScheduledNotificationAsync(request.identifier),
    ),
  );
}

export async function scheduleWorkoutNotifications(
  alerts: NotificationScheduleItem[],
): Promise<void> {
  await cancelWorkoutNotifications();
  const customSoundsAvailable = await installNotificationSounds();
  const nowMs = Date.now();

  await Promise.all(
    filterFutureNotifications(alerts, nowMs).map((alert) =>
      Notifications.scheduleNotificationAsync({
        content: {
          title: "Roundkeeper",
          body: alert.body,
          sound: resolveAlertSound(alert.sound, customSoundsAvailable),
          data: { [SESSION_ALERT_FLAG]: true },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(alert.atMs),
        },
      }),
    ),
  );
}

export async function scheduleTestNotification(
  sound: AlertSound = "default",
): Promise<void> {
  const customSoundsAvailable = await installNotificationSounds();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Roundkeeper",
      body: TEST_BODIES[sound],
      sound: resolveAlertSound(sound, customSoundsAvailable),
      data: { roundkeeperTestNotification: true },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
    },
  });
}

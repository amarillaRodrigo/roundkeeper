import * as Notifications from "expo-notifications";

import type { NotificationScheduleItem } from "./notificationSchedule";

const SESSION_ALERT_FLAG = "roundkeeperSessionNotification";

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
  const nowMs = Date.now();

  await Promise.all(
    alerts
      .filter((alert) => alert.atMs > nowMs)
      .map((alert) =>
        Notifications.scheduleNotificationAsync({
          content: {
            title: "Roundkeeper",
            body: alert.body,
            sound: "default",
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

export async function scheduleTestNotification(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Roundkeeper",
      body: "Aviso sonoro de prueba",
      sound: "default",
      data: { roundkeeperTestNotification: true },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
    },
  });
}

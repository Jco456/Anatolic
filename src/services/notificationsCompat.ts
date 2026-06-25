import Constants from 'expo-constants';

type ExpoNotifications = typeof import('expo-notifications');

let handlerConfigured = false;

/** expo-notifications push APIs throw in Expo Go (SDK 53+). Local APIs need a dev build. */
export function isNotificationsAvailable(): boolean {
  return Constants.appOwnership !== 'expo';
}

export function getNotificationsModule(): ExpoNotifications | null {
  if (!isNotificationsAvailable()) return null;

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Notifications = require('expo-notifications') as ExpoNotifications;

  if (!handlerConfigured) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    handlerConfigured = true;
  }

  return Notifications;
}

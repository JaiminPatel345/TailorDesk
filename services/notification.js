import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const notificationService = {
  async requestPermissions() {
    if (!Device.isDevice) {
      console.log('Notifications only work on physical devices');
      return false;
    }

    const {status: existingStatus} = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const {status} = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get push notification permissions');
      return false;
    }

    return true;
  },

  async scheduleOrderReminder(orderId, customerName, expectedDate, items) {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) return null;

    // Schedule notification for the day before expected date at 9 AM
    const notificationDate = new Date(expectedDate);
    notificationDate.setDate(notificationDate.getDate() - 1);
    notificationDate.setHours(9, 0, 0, 0);

    // Only schedule if in the future
    if (notificationDate > new Date()) {
      try {
        const notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Order Due Tomorrow',
            body: `${customerName}'s order (${items}) is due tomorrow`,
            data: {orderId, type: 'order_reminder'},
          },
          trigger: notificationDate,
        });

        return notificationId;
      } catch (error) {
        console.error('Error scheduling notification:', error);
        return null;
      }
    }

    return null;
  },

  async scheduleDayOfReminder(orderId, customerName, expectedDate, items) {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) return null;

    // Schedule notification for the expected date at 9 AM
    const notificationDate = new Date(expectedDate);
    notificationDate.setHours(9, 0, 0, 0);

    // Only schedule if in the future
    if (notificationDate > new Date()) {
      try {
        const notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Order Due Today',
            body: `${customerName}'s order (${items}) is due today`,
            data: {orderId, type: 'order_due'},
          },
          trigger: notificationDate,
        });

        return notificationId;
      } catch (error) {
        console.error('Error scheduling notification:', error);
        return null;
      }
    }

    return null;
  },

  async cancelNotification(notificationId) {
    if (notificationId) {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    }
  },

  async cancelAllNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },

  async getScheduledNotifications() {
    return await Notifications.getAllScheduledNotificationsAsync();
  },
};
touc;
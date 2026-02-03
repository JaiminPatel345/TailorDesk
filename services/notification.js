import { Platform } from 'react-native';

// Lazy load notifications to avoid import errors in Expo Go
let Notifications = null;
let Device = null;

const initNotifications = async () => {
  if (Notifications && Device) return true;
  
  try {
    const notificationsModule = await import('expo-notifications');
    const deviceModule = await import('expo-device');
    Notifications = notificationsModule;
    Device = deviceModule;
    
    // Configure notification handler
    if (Notifications && Device.isDevice) {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });
    }
    return true;
  } catch (error) {
    console.log('Notifications not available in this environment');
    return false;
  }
};

// Check if notifications are available
const isNotificationsAvailable = async () => {
  try {
    await initNotifications();
    return Notifications && Device && Device.isDevice;
  } catch (error) {
    console.warn('Notifications not available:', error);
    return false;
  }
};

export const notificationService = {
  async requestPermissions() {
    const available = await isNotificationsAvailable();
    if (!available) {
      console.log('Notifications not available in this environment');
      return false;
    }

    if (!Device.isDevice) {
      console.log('Notifications only work on physical devices');
      return false;
    }

    try {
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
    } catch (error) {
      console.warn('Error requesting notification permissions:', error);
      return false;
    }
  },

  async scheduleOrderReminder(orderId, customerName, expectedDate, items) {
    const available = await isNotificationsAvailable();
    if (!available) {
      console.log('Notifications not available - skipping reminder');
      return null;
    }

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
    const available = await isNotificationsAvailable();
    if (!available) {
      console.log('Notifications not available - skipping reminder');
      return null;
    }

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
    const available = await isNotificationsAvailable();
    if (!available || !notificationId) return;
    
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.warn('Error cancelling notification:', error);
    }
  },

  async cancelAllNotifications() {
    const available = await isNotificationsAvailable();
    if (!available) return;
    
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.warn('Error cancelling all notifications:', error);
    }
  },

  async getScheduledNotifications() {
    const available = await isNotificationsAvailable();
    if (!available) return [];
    
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.warn('Error getting scheduled notifications:', error);
      return [];
    }
  },
};


import {Tabs} from 'expo-router';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useEffect, useState} from 'react';
import {Provider} from 'react-redux';
import {store} from '../store/store';
import {initDatabase} from '../services/database';
import '../i18n/config';
import theme from '../constants/theme';

// Simple icons using Unicode
import {Ionicons} from '@expo/vector-icons';

const HomeIcon = ({color, size}) => <Ionicons name="home-outline" size={size} color={color} />;
const CustomersIcon = ({color, size}) => <Ionicons name="people-outline" size={size} color={color} />;
const EntitiesIcon = ({color, size}) => <Ionicons name="cut-outline" size={size} color={color} />;
const AnalyticsIcon = ({color, size}) => <Ionicons name="bar-chart-outline" size={size} color={color} />;

export default function Layout() {
  const {t, i18n} = useTranslation();
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    const setupApp = async () => {
      try {
        await initDatabase();
        setDbReady(true);
      } catch (error) {
        console.error('Failed to initialize database:', error);
      }
    };

    setupApp();
  }, []);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'gu' : 'en';
    i18n.changeLanguage(newLang);
  };

  if (!dbReady) {
    return (
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
    );
  }

  return (
      <Provider store={store}>
        <TouchableOpacity
            style={styles.langButton}
            onPress={toggleLanguage}
        >
          <Text style={styles.langButtonText}>
            {i18n.language === 'en' ? 'ગુજરાતી' : 'English'}
          </Text>
        </TouchableOpacity>

        <Tabs
            screenOptions={{
              tabBarActiveTintColor: theme.colors.primary,
              tabBarInactiveTintColor: theme.colors.textLight,
              tabBarStyle: {
                backgroundColor: theme.colors.surface,
                borderTopWidth: 1,
                borderTopColor: theme.colors.border,
                height: 60,
                paddingBottom: 8,
                paddingTop: 8,
                ...theme.shadows.lg,
              },
              tabBarLabelStyle: {
                fontSize: theme.fontSize.xs,
                fontWeight: theme.fontWeight.medium,
              },
              headerStyle: {
                backgroundColor: theme.colors.surface,
                elevation: 0,
                shadowOpacity: 0,
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.border,
              },
              headerTintColor: theme.colors.text,
              headerTitleStyle: {
                fontSize: theme.fontSize.xl,
                fontWeight: theme.fontWeight.bold,
              },
            }}
        >
          <Tabs.Screen
              name="index"
              options={{
                title: t('home'),
                tabBarIcon: ({color, size}) => <HomeIcon color={color}
                                                         size={size}/>,
              }}
          />
          <Tabs.Screen
              name="customers"
              options={{
                title: t('customers'),
                tabBarIcon: ({color, size}) => <CustomersIcon color={color}
                                                              size={size}/>,
              }}
          />
          <Tabs.Screen
              name="entities"
              options={{
                title: t('entities'),
                tabBarIcon: ({color, size}) => <EntitiesIcon color={color}
                                                             size={size}/>,
              }}
          />
          <Tabs.Screen
              name="analytics"
              options={{
                title: t('analytics'),
                tabBarIcon: ({color, size}) => <AnalyticsIcon color={color}
                                                              size={size}/>,
              }}
          />
          <Tabs.Screen
              name="create-order/index"
              options={{
                href: null,
                title: t('createOrder'),
              }}
          />
          <Tabs.Screen
              name="order-details/[id]"
              options={{
                href: null,
                title: t('orderDetails'),
              }}
          />
        </Tabs>
      </Provider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.text,
  },
  langButton: {
    position: 'absolute',
    top: 50,
    right: 16,
    zIndex: 1000,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.md,
  },
  langButtonText: {
    color: '#FFFFFF',
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
  },
  icon: {
    fontSize: 24,
  },
  iconFocused: {
    transform: [{scale: 1.2}],
  },
});
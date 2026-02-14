import {Tabs} from 'expo-router';
import {StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useEffect, useState} from 'react';
import {Provider} from 'react-redux';
import {store} from '../store/store';
import {initDatabase} from '../services/database';
import {ThemeProvider} from '../contexts/ThemeContext';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import '../i18n/config';
import theme from '../constants/theme';
import {Ionicons} from '@expo/vector-icons';
import ErrorBoundary from '../components/ErrorBoundary';

const HomeIcon = ({color, size}) => <Ionicons name="home-outline" size={size} color={color} />;
const CustomersIcon = ({color, size}) => <Ionicons name="people-outline" size={size} color={color} />;
const EntitiesIcon = ({color, size}) => <Ionicons name="cut-outline" size={size} color={color} />;
const AnalyticsIcon = ({color, size}) => <Ionicons name="bar-chart-outline" size={size} color={color} />;

function RootLayout() {
  const {t} = useTranslation();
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

  if (!dbReady) {
    return (
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
    );
  }

  return (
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
              headerShown: false,
              title: t('home'),
              tabBarIcon: ({color, size}) => <HomeIcon color={color} size={size}/>,
            }}
        />
        <Tabs.Screen
            name="customers"
            options={{
              headerShown: false,
              title: t('customers'),
              tabBarIcon: ({color, size}) => <CustomersIcon color={color} size={size}/>,
            }}
        />
        <Tabs.Screen
            name="entities"
            options={{
              headerShown: false,
              title: t('entities'),
              tabBarIcon: ({color, size}) => <EntitiesIcon color={color} size={size}/>,
            }}
        />
        <Tabs.Screen
            name="analytics"
            options={{
              headerShown: false,
              title: t('analytics'),
              tabBarIcon: ({color, size}) => <AnalyticsIcon color={color} size={size}/>,
            }}
        />
        <Tabs.Screen
            name="create-order/index"
            options={{
              href: null,
              headerShown: true,
              title: 'Create Order',
            }}
        />
        <Tabs.Screen
            name="order-details/[id]"
            options={{
              href: null,
              headerShown: true,
              title: 'Order Details',
            }}
        />
      </Tabs>
  );
}

export default function Layout() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <Provider store={store}>
          <ThemeProvider>
            <RootLayout />
          </ThemeProvider>
        </Provider>
      </SafeAreaProvider>
    </ErrorBoundary>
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
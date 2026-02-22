import React, { useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { Colors } from '../constants/colors';
import { useAuthListener, useAuth } from '../hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import {
  registerForPushNotifications,
  addNotificationResponseListener,
  subscribeToNotifications,
} from '../services/notifications';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();

function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );
}

export default function AppNavigator() {
  // Sync Firebase auth state to Zustand store
  useAuthListener();

  const { user, isLoading, isAuthenticated } = useAuth();
  const setNotifications = useNotificationStore((s) => s.setNotifications);
  const addNotification = useNotificationStore((s) => s.addNotification);

  // Set up push notifications + in-app notification listener once authenticated
  useEffect(() => {
    if (!user) return;

    let unsubscribeNotifications: (() => void) | undefined;

    const setup = async () => {
      // Register for push and save token
      await registerForPushNotifications(user.id);

      // Subscribe to Firestore notifications in real time
      unsubscribeNotifications = subscribeToNotifications(
        user.id,
        (notifications) => {
          setNotifications(notifications);
        }
      );
    };

    setup().catch(console.error);

    // Handle notification taps (deep-link handling can be added here)
    const sub = addNotificationResponseListener((response) => {
      console.log('Notification tapped:', response.notification.request.identifier);
    });

    return () => {
      unsubscribeNotifications?.();
      sub.remove();
    };
  }, [user, setNotifications, addNotification]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen name="Main" component={MainNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
});

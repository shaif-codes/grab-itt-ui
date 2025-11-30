import { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import { Provider } from 'react-redux';
import { store } from './src/store';
import HomeNav from './src/navigations/HomeNav';
import ErrorBoundary from './src/components/ErrorBoundary';
import * as Notifications from 'expo-notifications';
import {
  addNotificationReceivedListener,
  addNotificationResponseListener,
} from './src/services/notificationService';

enableScreens();

export default function App() {
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    // Listen for foreground notifications
    notificationListener.current = addNotificationReceivedListener(notification => {
      console.log('Notification received while app is open:', notification);
    });

    // Listen for notification taps
    responseListener.current = addNotificationResponseListener(response => {
      console.log('User tapped on notification:', response);
    });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, []);

  return (
    <ErrorBoundary>
      <Provider store={store}>
        <SafeAreaProvider>
          <HomeNav />
          <StatusBar style="auto" />
        </SafeAreaProvider>
      </Provider>
    </ErrorBoundary>
  );
}

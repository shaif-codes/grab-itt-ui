import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { colors, typography, spacing } from '@constants';
import { Ionicons } from '@expo/vector-icons';
import Header from '@components/Header';
import Button from '@components/Button';
import { BUTTONS } from '@constants/button';
import {
  registerForPushNotifications,
  scheduleLocalNotification,
  addNotificationReceivedListener,
  addNotificationResponseListener,
  getPushToken,
  cancelAllNotifications,
} from '../services/notificationService';
import { ProductListScreenNavigationProp } from '../types/navigation';
import { useAppDispatch } from '../store/hooks';
import { addNotification } from '../store/notificationsSlice';
import { NotificationType } from '../types/notification';

interface NotificationDemoScreenProps {
  navigation: ProductListScreenNavigationProp;
}

export default function NotificationDemoScreen({ navigation }: NotificationDemoScreenProps) {
  const dispatch = useAppDispatch();
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [status, setStatus] = useState('Not registered');
  
  const notificationListener = useRef<any>(null);
  const responseListener = useRef<any>(null);

  useEffect(() => {
    // Register for push notifications
    registerForPushNotifications().then(token => {
      setPushToken(token);
      setStatus(token ? 'Registered' : 'Failed to register');
    });

    // Listen for foreground notifications
    notificationListener.current = addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
      
      // Add to Redux store
      dispatch(addNotification({
        id: Date.now().toString(),
        type: NotificationType.PROMOTIONAL,
        title: notification.request.content.title || 'New Notification',
        message: notification.request.content.body || '',
        timestamp: Date.now(),
        read: false,
      }));
    });

    // Listen for notification taps
    responseListener.current = addNotificationResponseListener(response => {
      console.log('Notification tapped:', response);
      Alert.alert(
        'Notification Tapped!',
        `Title: ${response.notification.request.content.title}\n\n` +
        `Body: ${response.notification.request.content.body}`,
        [{ text: 'OK' }]
      );
    });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [dispatch]);

  const handleSendTestNotification = async () => {
    await scheduleLocalNotification(
      'Test Notification',
      'This is a test notification from GRABB ITT!',
      2
    );
    Alert.alert('Sent', 'Test notification will arrive in 2 seconds');
  };

  const handleSendOrderNotification = async () => {
    await scheduleLocalNotification(
      'Order Update',
      'Your order #12345 has been dispatched',
      3,
      { type: 'ORDER', orderId: '12345' }
    );
    
    // Add to Redux
    dispatch(addNotification({
      id: Date.now().toString(),
      type: NotificationType.ORDER_STATUS,
      title: 'Order Update',
      message: 'Your order #12345 has been dispatched',
      timestamp: Date.now(),
      read: false,
      data: { orderId: '12345' },
    }));
    
    Alert.alert('Sent', 'Order notification will arrive in 3 seconds');
  };

  const handleSendPromoNotification = async () => {
    await scheduleLocalNotification(
      'Special Offer!',
      'Get 50% off on all vegetables today',
      4,
      { type: 'PROMOTIONAL' }
    );
    
    // Add to Redux
    dispatch(addNotification({
      id: Date.now().toString(),
      type: NotificationType.PROMOTIONAL,
      title: 'Special Offer!',
      message: 'Get 50% off on all vegetables today',
      timestamp: Date.now(),
      read: false,
    }));
    
    Alert.alert('Sent', 'Promotional notification will arrive in 4 seconds');
  };

  const handleShowToken = async () => {
    const token = await getPushToken();
    if (token) {
      Alert.alert(
        'Push Token',
        `Your device push token:\n\n${token}\n\nCopy this to use for sending remote notifications.`,
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert('Error', 'Could not get push token');
    }
  };

  const handleClearAllScheduled = async () => {
    await cancelAllNotifications();
    Alert.alert('Cleared', 'All scheduled notifications cancelled');
  };

  const demoScenarios = [
    {
      title: 'Test Notification',
      description: 'Simple test notification in 2 seconds',
      icon: 'notifications-outline' as const,
      color: colors.primary,
      onPress: handleSendTestNotification,
    },
    {
      title: 'Order Update',
      description: 'Simulate order dispatch notification',
      icon: 'checkmark-circle-outline' as const,
      color: colors.success,
      onPress: handleSendOrderNotification,
    },
    {
      title: 'Special Offer',
      description: 'Simulate promotional notification',
      icon: 'megaphone-outline' as const,
      color: colors.warning,
      onPress: handleSendPromoNotification,
    },
  ];

  return (
    <View style={styles.container}>
      <Header 
        headerHeading="Push Notifications Demo" 
        onlyBadges={true}
        showBackBtn={true}
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollView}>
        {/* Status Section */}
        <View style={styles.statusSection}>
          <Ionicons 
            name={pushToken ? 'checkmark-circle' : 'alert-circle-outline'} 
            size={48} 
            color={pushToken ? colors.success : colors.warning} 
          />
          <Text style={styles.statusText}>Status: {status}</Text>
          <Text style={styles.statusSubtext}>
            {pushToken ? 'Device is registered for push notifications' : 'Registration pending or failed'}
          </Text>
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>About Push Notifications</Text>
          <Text style={styles.infoText}>
            Push notifications allow your app to send alerts to users even when the app is closed.
            Use the buttons below to test different notification types.
          </Text>
        </View>

        {/* Demo Buttons */}
        <View style={styles.buttonsSection}>
          <Text style={styles.sectionTitle}>Test Notifications</Text>
          {demoScenarios.map((scenario, index) => (
            <TouchableOpacity
              key={index}
              style={styles.scenarioButton}
              onPress={scenario.onPress}
            >
              <View style={[styles.iconContainer, { backgroundColor: scenario.color + '20' }]}>
                <Ionicons name={scenario.icon} size={24} color={scenario.color} />
              </View>
              <View style={styles.scenarioText}>
                <Text style={styles.scenarioTitle}>{scenario.title}</Text>
                <Text style={styles.scenarioDescription}>{scenario.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actionsSection}>
          <Button
            title="Show Push Token"
            onPress={handleShowToken}
            type={BUTTONS.SECONDARY}
            extraButtonStyle={styles.actionButton}
          />
          <Button
            title="Clear All Scheduled"
            onPress={handleClearAllScheduled}
            type={BUTTONS.OUTLINE}
            extraButtonStyle={styles.actionButton}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
    paddingTop: spacing.padding.lg,
  },
  scrollView: {
    flex: 1,
  },
  statusSection: {
    backgroundColor: colors.background.secondary,
    marginHorizontal: spacing.padding.md,
    marginTop: spacing.padding.md,
    padding: spacing.padding.lg,
    borderRadius: spacing.borderRadius.lg,
    alignItems: 'center',
  },
  statusText: {
    ...typography.textStyles.h3,
    color: colors.text.primary,
    marginTop: spacing.padding.sm,
  },
  statusSubtext: {
    ...typography.textStyles.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.padding.xs,
  },
  infoSection: {
    marginHorizontal: spacing.padding.md,
    marginTop: spacing.padding.lg,
    marginBottom: spacing.padding.sm,
  },
  sectionTitle: {
    ...typography.textStyles.h3,
    color: colors.text.primary,
    marginBottom: spacing.padding.md,
  },
  infoText: {
    ...typography.textStyles.body,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  buttonsSection: {
    paddingHorizontal: spacing.padding.md,
    marginTop: spacing.padding.lg,
  },
  scenarioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.padding.md,
    borderRadius: spacing.borderRadius.lg,
    marginBottom: spacing.padding.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.padding.md,
  },
  scenarioText: {
    flex: 1,
  },
  scenarioTitle: {
    ...typography.textStyles.cardTitle,
    color: colors.text.primary,
    marginBottom: spacing.xs,
    fontWeight: '700',
  },
  scenarioDescription: {
    ...typography.textStyles.caption,
    color: colors.text.secondary,
  },
  actionsSection: {
    paddingHorizontal: spacing.padding.md,
    paddingBottom: spacing.padding.xl,
    gap: spacing.padding.sm,
  },
  actionButton: {
    width: '100%',
  },
});


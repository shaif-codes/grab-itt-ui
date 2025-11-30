# Push Notifications Implementation Guide

## Overview
This app now supports push notifications using Expo's notification system. You can test different types of notifications through the demo screen.

## What's Been Implemented

### 1. Dependencies Installed
- `expo-notifications` - Core notification functionality
- `expo-device` - Device information for notification permissions
- `expo-constants` - App constants

### 2. Files Created

**`src/services/notificationService.ts`**
- Handles registration for push notifications
- Schedules local notifications
- Manages notification listeners
- Returns push tokens for backend integration

**`src/screens/NotificationDemoScreen.tsx`**
- Full-featured demo screen to test notifications
- Test different notification types
- View push token
- Clear scheduled notifications

### 3. Files Modified

**`App.tsx`**
- Added global notification listeners
- Handles foreground and background notifications

**`app.json`**
- Configured notification plugin
- Added necessary permissions

**`ProfileScreen.tsx`**
- Added "Push Notifications Demo" button to access demo

**`src/navigations/HomeNav.tsx`**
- Registered NotificationDemo screen in navigation

**`src/types/navigation.ts`**
- Added NotificationDemo route type

## How to Use

### Accessing the Demo
1. Navigate to the **Profile** tab
2. Tap on **"Push Notifications Demo"** (highlighted in yellow)
3. You'll see the demo screen with different test scenarios

### Testing Notifications

#### On Screen: Immediate Test (2 seconds)
- Tap "Test Notification" button
- Notification will appear in 2 seconds
- Great for quick testing

#### Order Update Notification (3 seconds)
- Tap "Order Update" button
- Simulates order status notification
- Automatically adds to your notifications list in Redux

#### Promotional Notification (4 seconds)
- Tap "Special Offer" button
- Simulates marketing notification
- Adds to notifications list in Redux

### View Push Token
- Tap "Show Push Token" to see your device's push token
- Copy this token to use for sending remote notifications from backend
- The token looks like: `ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]`

### Clear Scheduled Notifications
- Tap "Clear All Scheduled" to cancel all pending notifications

## How Notifications Work

### Local Notifications (Current Implementation)
- Scheduled by the app locally
- Work even without internet
- Perfect for reminders and timed alerts
- No backend required

### Remote Push Notifications (Future)
- Sent from your backend server
- Requires push token (visible in demo)
- Real-time delivery
- Backend sends notification via Expo's API or FCM

## Notification Flow

1. **User opens app** → Registers for push notifications
2. **App receives permissions** → Gets push token
3. **Token saved** → Backend stores token for user
4. **Backend sends notification** → Expo delivers to device
5. **User taps notification** → App opens and navigates based on data

## Integration with Existing Features

### Redux Integration
- Notifications are automatically added to Redux store
- Appears in the "Notifications" screen
- Badge count updates in real-time
- Mark as read functionality works

### Navigation Integration
- Notification taps can navigate to specific screens
- Deep linking based on notification data
- Order notifications → Orders screen
- Product notifications → Product detail screen

## Testing on Device

### Important Notes
- **Must test on physical device** - Simulators don't support push notifications
- **Grant permissions** - System will ask for notification permissions on first launch
- **iOS Testing** - Requires Apple Developer account for production
- **Android Testing** - Works with development builds

### Steps to Test
1. Run on physical device:
   ```bash
   npm run ios    # For iOS
   npm run android # For Android
   ```
2. Go to Profile → Push Notifications Demo
3. Tap any test button
4. Wait for notification to appear
5. Tap the notification to see it register

## Backend Integration (Future)

### Using Expo Push Notification Service
```javascript
// Node.js backend example
const { Expo } = require('expo-server-sdk');

const expo = new Expo();
let pushTokens = []; // Store tokens from app

async function sendNotification(pushToken, title, body, data) {
  const message = {
    to: pushToken,
    sound: 'default',
    title,
    body,
    data,
  };

  const chunks = expo.chunkPushNotifications([message]);
  const tickets = await expo.sendPushNotificationsAsync(chunks);
  console.log('Notification tickets:', tickets);
}
```

### Sending Notifications
```javascript
// When order status changes
sendNotification(
  user.pushToken,
  'Order Shipped',
  'Your order #12345 is on the way!',
  { type: 'ORDER', orderId: '12345' }
);
```

## Notification Types in App

1. **ORDER_STATUS** - Green icon, navigates to orders
2. **PROMOTIONAL** - Orange icon, navigates to products
3. **SYSTEM** - Blue icon, navigates to relevant screens

## Advanced Features (To Implement)

- [ ] Rich notifications with images
- [ ] Action buttons on notifications
- [ ] Notification grouping
- [ ] Badge management
- [ ] Notification scheduling UI
- [ ] User notification preferences
- [ ] Notification history
- [ ] Quiet hours configuration

## Troubleshooting

### Not receiving notifications?
1. Check device permissions in Settings
2. Make sure app is running (or background app refresh enabled)
3. For iOS, check notification permission in device Settings
4. Restart the app if needed

### Push token not showing?
- Make sure you're on a physical device
- Check console logs for errors
- Verify permissions are granted

## Resources

- [Expo Notifications Docs](https://docs.expo.dev/versions/latest/sdk/notifications/)
- [Push Notification Guide](https://docs.expo.dev/push-notifications/overview/)
- [iOS Setup](https://docs.expo.dev/push-notifications/push-notifications-setup/)
- [Android Setup](https://docs.expo.dev/push-notifications/push-notifications-setup/)


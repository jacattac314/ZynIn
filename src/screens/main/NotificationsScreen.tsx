import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackParamList, AppNotification } from '../../types';
import { Colors } from '../../constants/colors';
import { useNotificationStore } from '../../store/notificationStore';
import { markNotificationRead } from '../../services/notifications';
import { timeAgo } from '../../utils/date';

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'Notifications'>;
};

const NOTIFICATION_ICONS: Record<AppNotification['type'], string> = {
  zen_in: '✨',
  friend_request: '👋',
  friend_accepted: '🤝',
};

export default function NotificationsScreen({ navigation }: Props) {
  const { notifications, markAsRead, markAllAsRead } = useNotificationStore();

  useEffect(() => {
    return () => {
      markAllAsRead();
    };
  }, [markAllAsRead]);

  const handlePress = async (notification: AppNotification) => {
    if (!notification.read) {
      markAsRead(notification.id);
      await markNotificationRead(notification.id).catch(console.error);
    }
    if (notification.type === 'zen_in' && notification.refId) {
      navigation.navigate('CheckInDetail', { checkInId: notification.refId });
    } else if (
      notification.type === 'friend_request' ||
      notification.type === 'friend_accepted'
    ) {
      if (notification.fromUserId) {
        navigation.navigate('FriendProfile', { userId: notification.fromUserId });
      }
    }
  };

  const renderNotification = ({ item }: { item: AppNotification }) => (
    <TouchableOpacity
      style={[styles.item, !item.read && styles.itemUnread]}
      onPress={() => handlePress(item)}
      activeOpacity={0.8}
    >
      <View style={styles.iconWrapper}>
        <Text style={styles.icon}>{NOTIFICATION_ICONS[item.type]}</Text>
      </View>
      <View style={styles.textWrapper}>
        <Text style={styles.itemTitle}>
          {item.fromUserProfile?.name ?? 'Someone'}
          {' '}
          {item.type === 'zen_in'
            ? 'posted a ZenIn'
            : item.type === 'friend_request'
            ? 'sent you a friend request'
            : 'accepted your friend request'}
        </Text>
        <Text style={styles.itemTime}>{timeAgo(item.createdAt)}</Text>
      </View>
      {!item.read && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        <View style={styles.headerRight} />
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderNotification}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔔</Text>
            <Text style={styles.emptyTitle}>No notifications</Text>
            <Text style={styles.emptySubtext}>
              You&apos;ll be notified when friends post ZenIns or send you requests.
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    flex: 1,
  },
  backBtnText: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  headerRight: {
    flex: 1,
  },
  list: {
    padding: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    gap: 12,
  },
  itemUnread: {
    backgroundColor: Colors.primary + '0A',
    borderWidth: 1,
    borderColor: Colors.primary + '33',
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
  },
  textWrapper: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  itemTime: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});

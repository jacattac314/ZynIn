import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackParamList, CheckIn } from '../../types';
import { Colors } from '../../constants/colors';
import { CheckInCard } from '../../components/CheckInCard';
import { useAuth } from '../../hooks/useAuth';
import { useCheckIns } from '../../hooks/useCheckIns';
import { useFriends } from '../../hooks/useFriends';
import { useNotificationStore } from '../../store/notificationStore';

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'MainTabs'>;
};

export default function HomeScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { friendCheckIns, isLoadingFeed, refresh } = useCheckIns();
  const { friends } = useFriends();
  const unreadCount = useNotificationStore((s) => s.unreadCount);

  const handleCheckInPress = (checkIn: CheckIn) => {
    navigation.navigate('CheckInDetail', { checkInId: checkIn.id });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hey {user?.name?.split(' ')[0] ?? 'there'} 👋
          </Text>
          <Text style={styles.subtitle}>
            {friends.length > 0
              ? `${friends.length} friend${friends.length !== 1 ? 's' : ''} connected`
              : 'Add friends to see their ZenIns'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.notifBtn}
          onPress={() => navigation.navigate('Notifications')}
          accessibilityLabel={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        >
          <Text style={styles.notifIcon}>🔔</Text>
          {unreadCount > 0 && (
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Feed */}
      <FlatList
        data={friendCheckIns}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CheckInCard checkIn={item} onPress={handleCheckInPress} />
        )}
        contentContainerStyle={styles.feed}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingFeed}
            onRefresh={refresh}
            tintColor={Colors.primary}
          />
        }
        ListHeaderComponent={
          friendCheckIns.length > 0 ? (
            <Text style={styles.feedHeader}>Recent ZenIns</Text>
          ) : null
        }
        ListEmptyComponent={
          !isLoadingFeed ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🌟</Text>
              <Text style={styles.emptyTitle}>
                {friends.length === 0
                  ? 'Add your first friend'
                  : 'No recent ZenIns'}
              </Text>
              <Text style={styles.emptySubtext}>
                {friends.length === 0
                  ? "Once you add friends, you'll see their check-ins here."
                  : "Your friends haven't posted recently. Why not start the vibe?"}
              </Text>
              {friends.length === 0 && (
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => navigation.navigate('AddFriend')}
                >
                  <Text style={styles.emptyBtnText}>Add Friends</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : null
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  notifBtn: {
    position: 'relative',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  notifIcon: {
    fontSize: 20,
  },
  notifBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: Colors.accent,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  notifBadgeText: {
    color: Colors.white,
    fontSize: 9,
    fontWeight: '800',
  },
  feed: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  feedHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
    marginTop: 4,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  emptyBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 28,
  },
  emptyBtnText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 15,
  },
});

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  FlatList,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MainStackParamList, CheckIn, Friend } from '../../types';
import { Colors } from '../../constants/colors';
import { CheckInCard } from '../../components/CheckInCard';
import { ZenBadge } from '../../components/ZenTypeButton';
import { useAuth } from '../../hooks/useAuth';
import { useCheckIns } from '../../hooks/useCheckIns';
import { useFriends } from '../../hooks/useFriends';
import { useNotificationStore } from '../../store/notificationStore';
import { isCheckInActive, timeAgo } from '../../utils/date';
import { ZEN_TYPES_MAP } from '../../constants/zenTypes';

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'MainTabs'>;
};

// Friends who posted in the last 2 hours are considered "active now"
const ACTIVE_WINDOW_MS = 2 * 60 * 60 * 1000;

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
  value,
  label,
  emoji,
  accent,
}: {
  value: string | number;
  label: string;
  emoji: string;
  accent?: string;
}) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={[styles.statValue, accent ? { color: accent } : null]}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ActiveFriendBubble({
  friend,
  onPress,
}: {
  friend: Friend;
  onPress: (friend: Friend) => void;
}) {
  const zenType = friend.latestCheckIn?.zenTypeId
    ? ZEN_TYPES_MAP[friend.latestCheckIn.zenTypeId]
    : null;

  return (
    <TouchableOpacity style={styles.bubble} onPress={() => onPress(friend)}>
      <View style={styles.bubbleAvatarWrapper}>
        {friend.avatarUrl ? (
          <Image source={{ uri: friend.avatarUrl }} style={styles.bubbleAvatar} />
        ) : (
          <View
            style={[
              styles.bubbleAvatar,
              styles.bubbleAvatarPlaceholder,
              zenType ? { borderColor: zenType.color } : null,
            ]}
          >
            <Text style={styles.bubbleAvatarInitial}>
              {friend.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        {zenType && (
          <View style={[styles.bubbleZenDot, { backgroundColor: zenType.color }]}>
            <Text style={styles.bubbleZenEmoji}>{zenType.emoji}</Text>
          </View>
        )}
      </View>
      <Text style={styles.bubbleName} numberOfLines={1}>
        {friend.name.split(' ')[0]}
      </Text>
      {friend.latestCheckIn && (
        <Text style={styles.bubbleTime}>
          {timeAgo(friend.latestCheckIn.timestamp)}
        </Text>
      )}
    </TouchableOpacity>
  );
}

function MyStatusCard({
  myLatestCheckIn,
  onPost,
  onPress,
}: {
  myLatestCheckIn: CheckIn | null;
  onPost: () => void;
  onPress: (checkIn: CheckIn) => void;
}) {
  const isActive =
    myLatestCheckIn && isCheckInActive(myLatestCheckIn.expiresAt);

  if (!isActive || !myLatestCheckIn) {
    return (
      <TouchableOpacity style={styles.myStatusEmpty} onPress={onPost} activeOpacity={0.85}>
        <LinearGradient
          colors={Colors.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.myStatusEmptyGradient}
        >
          <Text style={styles.myStatusEmptyEmoji}>🧘</Text>
          <View style={styles.myStatusEmptyText}>
            <Text style={styles.myStatusEmptyTitle}>Share your vibe</Text>
            <Text style={styles.myStatusEmptySubtitle}>
              Let friends know how you&apos;re feeling
            </Text>
          </View>
          <Text style={styles.myStatusCta}>ZenIn →</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.myStatusCard}
      onPress={() => onPress(myLatestCheckIn)}
      activeOpacity={0.88}
    >
      <View style={styles.myStatusHeader}>
        <Text style={styles.myStatusLabel}>Your current vibe</Text>
        <Text style={styles.myStatusTime}>
          {timeAgo(myLatestCheckIn.timestamp)}
        </Text>
      </View>
      {myLatestCheckIn.zenType && (
        <ZenBadge zenType={myLatestCheckIn.zenType} size="lg" />
      )}
      {myLatestCheckIn.message ? (
        <Text style={styles.myStatusMessage} numberOfLines={2}>
          {myLatestCheckIn.message}
        </Text>
      ) : null}
      <TouchableOpacity style={styles.updateBtn} onPress={onPost}>
        <Text style={styles.updateBtnText}>Update vibe</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function DashboardScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { friendCheckIns, myCheckIns, isLoadingFeed, refresh } = useCheckIns();
  const { friends } = useFriends();
  const unreadCount = useNotificationStore((s) => s.unreadCount);

  // Derive stats
  const todayStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }, []);

  const checkInsToday = useMemo(
    () =>
      friendCheckIns.filter(
        (c) => new Date(c.timestamp).getTime() >= todayStart
      ).length,
    [friendCheckIns, todayStart]
  );

  const activeFriends = useMemo(
    () =>
      friends.filter(
        (f) =>
          f.latestCheckIn &&
          Date.now() - new Date(f.latestCheckIn.timestamp).getTime() <
            ACTIVE_WINDOW_MS
      ),
    [friends]
  );

  const myLatestCheckIn = myCheckIns[0] ?? null;

  const goToCheckIn = () => {
    // Navigate to the CheckIn tab
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (navigation as any).navigate('CheckIn');
  };

  const handleFeedPress = (checkIn: CheckIn) => {
    navigation.navigate('CheckInDetail', { checkInId: checkIn.id });
  };

  const handleFriendBubblePress = (friend: Friend) => {
    navigation.navigate('FriendProfile', { userId: friend.id });
  };

  // ─── Sections rendered inside the FlatList header ──────────────────────────

  const ListHeader = (
    <View>
      {/* ── App Header ─────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>
            {getGreeting()}, {user?.name?.split(' ')[0] ?? 'there'} 👋
          </Text>
          <Text style={styles.subtitle}>
            {friends.length > 0
              ? `${friends.length} friend${friends.length !== 1 ? 's' : ''} in your network`
              : 'Add friends to get started'}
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

      {/* ── My current status card ─────────────────────────── */}
      <View style={styles.section}>
        <MyStatusCard
          myLatestCheckIn={myLatestCheckIn}
          onPost={goToCheckIn}
          onPress={handleFeedPress}
        />
      </View>

      {/* ── Stats row ──────────────────────────────────────── */}
      <View style={styles.statsRow}>
        <StatCard
          emoji="👥"
          value={friends.length}
          label="Friends"
        />
        <StatCard
          emoji="⚡"
          value={activeFriends.length}
          label="Active now"
          accent={activeFriends.length > 0 ? Colors.success : undefined}
        />
        <StatCard
          emoji="✨"
          value={checkInsToday}
          label="Today"
          accent={checkInsToday > 0 ? Colors.primary : undefined}
        />
      </View>

      {/* ── Active friends strip ────────────────────────────── */}
      {activeFriends.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active now</Text>
            <View style={styles.activeDot} />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bubbleRow}
          >
            {activeFriends.map((friend) => (
              <ActiveFriendBubble
                key={friend.id}
                friend={friend}
                onPress={handleFriendBubblePress}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* ── Feed header ─────────────────────────────────────── */}
      {friendCheckIns.length > 0 && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent ZenIns</Text>
        </View>
      )}
    </View>
  );

  const ListEmpty = !isLoadingFeed ? (
    <View style={styles.empty}>
      <Text style={styles.emptyEmoji}>🌟</Text>
      <Text style={styles.emptyTitle}>
        {friends.length === 0 ? 'Add your first friend' : 'All quiet for now'}
      </Text>
      <Text style={styles.emptySubtext}>
        {friends.length === 0
          ? "Once you add friends, you'll see their check-ins here."
          : "No recent ZenIns — why not kick things off?"}
      </Text>
      {friends.length === 0 ? (
        <TouchableOpacity
          style={styles.emptyBtn}
          onPress={() => navigation.navigate('AddFriend')}
        >
          <Text style={styles.emptyBtnText}>Add Friends</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.emptyBtn} onPress={goToCheckIn}>
          <Text style={styles.emptyBtnText}>Post a ZenIn</Text>
        </TouchableOpacity>
      )}
    </View>
  ) : null;

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={friendCheckIns}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CheckInCard checkIn={item} onPress={handleFeedPress} />
        )}
        contentContainerStyle={styles.feed}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingFeed}
            onRefresh={refresh}
            tintColor={Colors.primary}
          />
        }
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  feed: {
    paddingBottom: 32,
    paddingHorizontal: 16,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerLeft: {
    flex: 1,
    paddingRight: 12,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 3,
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
  notifIcon: { fontSize: 20 },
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

  // Sections
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 4,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  statEmoji: { fontSize: 20 },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },

  // My Status card – active state
  myStatusCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
    gap: 8,
  },
  myStatusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  myStatusLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  myStatusTime: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  myStatusMessage: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  updateBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    marginTop: 4,
  },
  updateBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },

  // My Status card – empty / CTA state
  myStatusEmpty: {
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  myStatusEmptyGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    gap: 12,
  },
  myStatusEmptyEmoji: { fontSize: 32 },
  myStatusEmptyText: { flex: 1 },
  myStatusEmptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.white,
  },
  myStatusEmptySubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  myStatusCta: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.white,
  },

  // Active friends strip
  bubbleRow: {
    gap: 12,
    paddingVertical: 4,
  },
  bubble: {
    alignItems: 'center',
    width: 68,
  },
  bubbleAvatarWrapper: {
    position: 'relative',
    marginBottom: 6,
  },
  bubbleAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2.5,
    borderColor: Colors.border,
  },
  bubbleAvatarPlaceholder: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleAvatarInitial: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '700',
  },
  bubbleZenDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleZenEmoji: { fontSize: 11 },
  bubbleName: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  bubbleTime: {
    fontSize: 10,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 1,
  },

  // Empty state
  empty: {
    alignItems: 'center',
    paddingTop: 48,
    paddingHorizontal: 32,
  },
  emptyEmoji: { fontSize: 52, marginBottom: 14 },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
  },
  emptyBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 26,
  },
  emptyBtnText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 15,
  },
});

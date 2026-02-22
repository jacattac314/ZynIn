import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackParamList, Friend, FriendRequest } from '../../types';
import { Colors } from '../../constants/colors';
import { FriendCard } from '../../components/FriendCard';
import { useFriends } from '../../hooks/useFriends';
import { respondToFriendRequest, removeFriend } from '../../services/friends';

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'MainTabs'>;
};

export default function FriendsScreen({ navigation }: Props) {
  const { friends, pendingRequests, isLoadingFriends, error, refresh } = useFriends();
  const [activeTab, setActiveTab] = useState<'friends' | 'requests'>('friends');
  const [respondingTo, setRespondingTo] = useState<string | null>(null);

  const handleRespondToRequest = async (request: FriendRequest, accept: boolean) => {
    setRespondingTo(request.id);
    try {
      await respondToFriendRequest(request.id, accept);
      await refresh();
    } catch {
      Alert.alert('Error', 'Failed to respond to friend request. Please try again.');
    } finally {
      setRespondingTo(null);
    }
  };

  const handleRemoveFriend = (friend: Friend) => {
    Alert.alert(
      'Remove Friend',
      `Remove ${friend.name} from your friends?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeFriend(friend.friendshipId);
              await refresh();
            } catch {
              Alert.alert('Error', 'Failed to remove friend.');
            }
          },
        },
      ]
    );
  };

  const renderFriend = ({ item }: { item: Friend }) => (
    <FriendCard
      friend={item}
      onPress={(f) =>
        navigation.navigate('FriendProfile', { userId: f.id })
      }
    />
  );

  const renderRequest = ({ item }: { item: FriendRequest }) => (
    <View style={styles.requestCard}>
      <View style={styles.requestInfo}>
        <View style={styles.requestAvatar}>
          <Text style={styles.requestAvatarText}>
            {(item.userProfile?.name ?? '?').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View>
          <Text style={styles.requestName}>
            {item.userProfile?.name ?? 'Unknown user'}
          </Text>
          <Text style={styles.requestSubtext}>Wants to connect with you</Text>
        </View>
      </View>
      <View style={styles.requestActions}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.acceptBtn]}
          onPress={() => handleRespondToRequest(item, true)}
          disabled={respondingTo === item.id}
        >
          <Text style={styles.acceptBtnText}>Accept</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.declineBtn]}
          onPress={() => handleRespondToRequest(item, false)}
          disabled={respondingTo === item.id}
        >
          <Text style={styles.declineBtnText}>Decline</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Friends</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddFriend')}
          accessibilityLabel="Add a friend"
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'friends' && styles.tabActive]}
          onPress={() => setActiveTab('friends')}
        >
          <Text
            style={[styles.tabText, activeTab === 'friends' && styles.tabTextActive]}
          >
            My Friends ({friends.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'requests' && styles.tabActive]}
          onPress={() => setActiveTab('requests')}
        >
          <Text
            style={[styles.tabText, activeTab === 'requests' && styles.tabTextActive]}
          >
            Requests
            {pendingRequests.length > 0 && (
              <Text style={styles.badge}> {pendingRequests.length}</Text>
            )}
          </Text>
        </TouchableOpacity>
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}

      {activeTab === 'friends' ? (
        <FlatList
          data={friends}
          keyExtractor={(item) => item.id}
          renderItem={renderFriend}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={isLoadingFriends} onRefresh={refresh} />
          }
          ListEmptyComponent={
            !isLoadingFriends ? (
              <View style={styles.empty}>
                <Text style={styles.emptyEmoji}>👥</Text>
                <Text style={styles.emptyTitle}>No friends yet</Text>
                <Text style={styles.emptySubtext}>
                  Add friends to see their ZenIns and share yours with them.
                </Text>
                <TouchableOpacity
                  style={styles.emptyAddBtn}
                  onPress={() => navigation.navigate('AddFriend')}
                >
                  <Text style={styles.emptyAddBtnText}>Add your first friend</Text>
                </TouchableOpacity>
              </View>
            ) : null
          }
          onLongPress={undefined}
        />
      ) : (
        <FlatList
          data={pendingRequests}
          keyExtractor={(item) => item.id}
          renderItem={renderRequest}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={isLoadingFriends} onRefresh={refresh} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📬</Text>
              <Text style={styles.emptyTitle}>No pending requests</Text>
              <Text style={styles.emptySubtext}>
                When someone sends you a friend request, it will appear here.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

// Long-press to remove friend helper (used via FriendCard's onLongPress if added)
// For now, removal is via the profile screen.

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
    paddingBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  addButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 12,
    marginBottom: 4,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.white,
  },
  badge: {
    color: Colors.accent,
    fontWeight: '800',
  },
  list: {
    padding: 20,
    paddingTop: 12,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 32,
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
    marginBottom: 24,
  },
  emptyAddBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  emptyAddBtnText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 15,
  },
  errorText: {
    color: Colors.error,
    textAlign: 'center',
    marginTop: 12,
    fontSize: 14,
  },
  requestCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  requestInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  requestAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  requestAvatarText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  requestName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  requestSubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  requestActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  acceptBtn: {
    backgroundColor: Colors.primary,
  },
  acceptBtnText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  declineBtn: {
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  declineBtnText: {
    color: Colors.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
});

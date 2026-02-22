import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Friend } from '../types';
import { Colors } from '../constants/colors';
import { ZenBadge } from './ZenTypeButton';
import { timeAgo } from '../utils/date';

interface FriendCardProps {
  friend: Friend;
  onPress?: (friend: Friend) => void;
}

export function FriendCard({ friend, onPress }: FriendCardProps) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress?.(friend)}
      activeOpacity={0.8}
    >
      <View style={styles.avatarWrapper}>
        {friend.avatarUrl ? (
          <Image source={{ uri: friend.avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarInitial}>
              {friend.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <View
          style={[
            styles.onlineDot,
            { backgroundColor: friend.isOnline ? Colors.online : Colors.offline },
          ]}
        />
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{friend.name}</Text>
        {friend.latestCheckIn?.zenType ? (
          <ZenBadge zenType={friend.latestCheckIn.zenType} size="sm" />
        ) : (
          <Text style={styles.noActivity}>No recent activity</Text>
        )}
      </View>

      {friend.latestCheckIn && (
        <Text style={styles.time}>
          {timeAgo(friend.latestCheckIn.timestamp)}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  info: {
    flex: 1,
    marginLeft: 12,
    gap: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  noActivity: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  time: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginLeft: 8,
  },
});

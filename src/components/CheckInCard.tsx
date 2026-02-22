import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { CheckIn } from '../types';
import { Colors } from '../constants/colors';
import { ZenBadge } from './ZenTypeButton';
import { timeAgo } from '../utils/date';
import { locationTypeLabel } from '../utils/privacy';

interface CheckInCardProps {
  checkIn: CheckIn;
  onPress?: (checkIn: CheckIn) => void;
  showUser?: boolean;
}

export function CheckInCard({ checkIn, onPress, showUser = true }: CheckInCardProps) {
  const hasLocation = checkIn.lat !== undefined || checkIn.locationType === 'neighborhood';

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress?.(checkIn)}
      activeOpacity={onPress ? 0.8 : 1}
    >
      {showUser && checkIn.userProfile && (
        <View style={styles.header}>
          {checkIn.userProfile.avatarUrl ? (
            <Image
              source={{ uri: checkIn.userProfile.avatarUrl }}
              style={styles.avatar}
            />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarInitial}>
                {checkIn.userProfile.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{checkIn.userProfile.name}</Text>
            <Text style={styles.timestamp}>{timeAgo(checkIn.timestamp)}</Text>
          </View>
        </View>
      )}

      {checkIn.zenType && (
        <View style={styles.zenRow}>
          <ZenBadge zenType={checkIn.zenType} size="md" />
        </View>
      )}

      {checkIn.message ? (
        <Text style={styles.message}>{checkIn.message}</Text>
      ) : null}

      {hasLocation && (
        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <Text style={styles.locationText}>
            {locationTypeLabel(checkIn.locationType)}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarPlaceholder: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  userInfo: {
    marginLeft: 10,
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  timestamp: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  zenRow: {
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  locationIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  locationText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});

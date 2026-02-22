import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { ZenType } from '../types';
import { Colors } from '../constants/colors';

interface ZenTypeButtonProps {
  zenType: ZenType;
  selected: boolean;
  onPress: (zenType: ZenType) => void;
  style?: ViewStyle;
}

export function ZenTypeButton({
  zenType,
  selected,
  onPress,
  style,
}: ZenTypeButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        { borderColor: zenType.color },
        selected && { backgroundColor: zenType.color },
        style,
      ]}
      onPress={() => onPress(zenType)}
      activeOpacity={0.8}
      accessibilityLabel={`Select ${zenType.label}`}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text style={styles.emoji}>{zenType.emoji}</Text>
      <Text style={[styles.label, selected && styles.labelSelected]}>
        {zenType.label}
      </Text>
    </TouchableOpacity>
  );
}

interface ZenBadgeProps {
  zenType: ZenType;
  size?: 'sm' | 'md' | 'lg';
}

export function ZenBadge({ zenType, size = 'md' }: ZenBadgeProps) {
  const emojiSize = size === 'sm' ? 14 : size === 'lg' ? 24 : 18;
  const fontSize = size === 'sm' ? 10 : size === 'lg' ? 14 : 12;

  return (
    <View style={[styles.badge, { backgroundColor: zenType.color + '33' }]}>
      <Text style={{ fontSize: emojiSize }}>{zenType.emoji}</Text>
      <Text style={[styles.badgeLabel, { fontSize, color: zenType.color }]}>
        {zenType.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 24,
    borderWidth: 2,
    backgroundColor: Colors.white,
    marginRight: 8,
    marginBottom: 8,
    gap: 6,
  },
  emoji: {
    fontSize: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  labelSelected: {
    color: Colors.white,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    gap: 4,
  },
  badgeLabel: {
    fontWeight: '600',
  },
});

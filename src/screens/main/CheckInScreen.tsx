import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { ZenTypeButton } from '../../components/ZenTypeButton';
import { Button } from '../../components/Button';
import { ZEN_TYPES, EXPIRY_OPTIONS, MAX_MESSAGE_LENGTH } from '../../constants';
import { ZenType, LocationType } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { createCheckIn } from '../../services/checkIns';
import { useCheckInStore } from '../../store/checkInStore';
import { locationTypeLabel } from '../../utils/privacy';

const LOCATION_OPTIONS: LocationType[] = ['exact', 'neighborhood', 'hidden'];

export default function CheckInScreen() {
  const { user } = useAuth();
  const { coordinates, permissionStatus, requestPermission, refresh: refreshLocation } =
    useLocation();
  const addCheckIn = useCheckInStore((s) => s.addCheckIn);

  const [selectedZen, setSelectedZen] = useState<ZenType>(ZEN_TYPES[0]);
  const [message, setMessage] = useState('');
  const [locationType, setLocationType] = useState<LocationType>('neighborhood');
  const [shareLocation, setShareLocation] = useState(true);
  const [expiresInHours, setExpiresInHours] = useState<number | null>(8);
  const [loading, setLoading] = useState(false);
  const [posted, setPosted] = useState(false);

  const handleLocationToggle = useCallback(
    async (value: boolean) => {
      if (value && !permissionStatus?.granted) {
        const granted = await requestPermission();
        if (!granted) {
          Alert.alert(
            'Location Permission Needed',
            'ZenIn needs location access to share where you are. You can still post without a location.',
            [
              { text: 'Skip', onPress: () => setShareLocation(false) },
              { text: 'Open Settings', onPress: () => setShareLocation(false) },
            ]
          );
          return;
        }
        await refreshLocation();
      }
      setShareLocation(value);
    },
    [permissionStatus, requestPermission, refreshLocation]
  );

  const handlePost = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const checkIn = await createCheckIn(user.id, {
        zenTypeId: selectedZen.id,
        message: message.trim() || undefined,
        lat:
          shareLocation && coordinates ? coordinates.latitude : undefined,
        lon:
          shareLocation && coordinates ? coordinates.longitude : undefined,
        locationType: shareLocation ? locationType : 'hidden',
        expiresInHours: expiresInHours ?? undefined,
      });
      addCheckIn(checkIn);
      setPosted(true);
      setMessage('');
      setTimeout(() => setPosted(false), 3000);
    } catch (err) {
      Alert.alert('Error', 'Failed to post your ZenIn. Please try again.');
      console.error('CheckIn error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (posted) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={Colors.gradientPrimary}
          style={styles.successScreen}
        >
          <Text style={styles.successEmoji}>{selectedZen.emoji}</Text>
          <Text style={styles.successTitle}>ZenIn Posted!</Text>
          <Text style={styles.successSubtitle}>
            Your friends can now see your {selectedZen.label}.
          </Text>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>How are you feeling?</Text>
            <Text style={styles.subtitle}>Pick your Zen and share it with friends</Text>
          </View>

          {/* Zen type picker */}
          <Text style={styles.sectionLabel}>Choose your Zen</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.zenScroll}
          >
            {ZEN_TYPES.map((zen) => (
              <ZenTypeButton
                key={zen.id}
                zenType={zen}
                selected={selectedZen.id === zen.id}
                onPress={setSelectedZen}
              />
            ))}
          </ScrollView>

          {/* Selected zen preview */}
          <View
            style={[
              styles.selectedPreview,
              { backgroundColor: selectedZen.color + '22' },
            ]}
          >
            <Text style={styles.selectedEmoji}>{selectedZen.emoji}</Text>
            <Text style={[styles.selectedLabel, { color: selectedZen.color }]}>
              {selectedZen.label}
            </Text>
          </View>

          {/* Optional message */}
          <Text style={styles.sectionLabel}>Add a message (optional)</Text>
          <View style={styles.messageBox}>
            <TextInput
              style={styles.messageInput}
              placeholder="What's the vibe? Add a note..."
              placeholderTextColor={Colors.textMuted}
              value={message}
              onChangeText={setMessage}
              maxLength={MAX_MESSAGE_LENGTH}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>
              {message.length}/{MAX_MESSAGE_LENGTH}
            </Text>
          </View>

          {/* Location sharing */}
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <View>
                <Text style={styles.sectionLabel}>Share location</Text>
                <Text style={styles.sectionSubtext}>
                  Let friends know where you are
                </Text>
              </View>
              <Switch
                value={shareLocation}
                onValueChange={handleLocationToggle}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            </View>

            {shareLocation && (
              <View style={styles.locationTypes}>
                {LOCATION_OPTIONS.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.locationOption,
                      locationType === type && styles.locationOptionSelected,
                    ]}
                    onPress={() => setLocationType(type)}
                  >
                    <Text
                      style={[
                        styles.locationOptionText,
                        locationType === type && styles.locationOptionTextSelected,
                      ]}
                    >
                      {type === 'exact' ? '📍' : type === 'neighborhood' ? '🏘️' : '🙈'}{' '}
                      {locationTypeLabel(type)}
                    </Text>
                  </TouchableOpacity>
                ))}
                <Text style={styles.locationHint}>
                  {locationType === 'exact'
                    ? 'Your precise coordinates will be shared.'
                    : locationType === 'neighborhood'
                    ? 'Only an approximate area will be shown.'
                    : 'Your location will not be shared.'}
                </Text>
              </View>
            )}
          </View>

          {/* Expiry */}
          <Text style={styles.sectionLabel}>Expires after</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.expiryScroll}
          >
            {EXPIRY_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={String(opt.value)}
                style={[
                  styles.expiryOption,
                  expiresInHours === opt.value && styles.expiryOptionSelected,
                ]}
                onPress={() => setExpiresInHours(opt.value)}
              >
                <Text
                  style={[
                    styles.expiryOptionText,
                    expiresInHours === opt.value && styles.expiryOptionTextSelected,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Post button */}
          <View style={styles.postSection}>
            <Button
              title={`Post ${selectedZen.emoji} ${selectedZen.label}`}
              onPress={handlePost}
              loading={loading}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: 4,
  },
  sectionSubtext: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  zenScroll: {
    paddingBottom: 8,
    flexWrap: 'nowrap',
  },
  selectedPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    gap: 10,
  },
  selectedEmoji: {
    fontSize: 32,
  },
  selectedLabel: {
    fontSize: 18,
    fontWeight: '700',
  },
  messageBox: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 20,
    minHeight: 90,
  },
  messageInput: {
    fontSize: 15,
    color: Colors.textPrimary,
    minHeight: 60,
    lineHeight: 22,
  },
  charCount: {
    alignSelf: 'flex-end',
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  locationTypes: {
    gap: 8,
  },
  locationOption: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  locationOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '11',
  },
  locationOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  locationOptionTextSelected: {
    color: Colors.primary,
  },
  locationHint: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 4,
    fontStyle: 'italic',
  },
  expiryScroll: {
    gap: 8,
    paddingBottom: 20,
  },
  expiryOption: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  expiryOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  expiryOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  expiryOptionTextSelected: {
    color: Colors.white,
  },
  postSection: {
    marginTop: 8,
  },
  successScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  successEmoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    lineHeight: 24,
  },
});

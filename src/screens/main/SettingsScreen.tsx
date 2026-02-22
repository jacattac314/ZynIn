import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackParamList, PrivacySetting } from '../../types';
import { Colors } from '../../constants/colors';
import { useAuth } from '../../hooks/useAuth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuthStore } from '../../store/authStore';

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'Settings'>;
};

const PRIVACY_OPTIONS: { value: PrivacySetting; label: string; description: string }[] = [
  {
    value: 'friends_only',
    label: 'Friends only',
    description: 'All accepted friends can see your ZenIns',
  },
  {
    value: 'close_friends',
    label: 'Close friends',
    description: 'Only close friends you designate can see your ZenIns',
  },
  {
    value: 'nobody',
    label: 'Nobody',
    description: 'Your ZenIns are private to you',
  },
];

export default function SettingsScreen({ navigation }: Props) {
  const { user } = useAuth();
  const setUser = useAuthStore((s) => s.setUser);
  const [privacy, setPrivacy] = useState<PrivacySetting>(
    user?.privacySetting ?? 'friends_only'
  );
  const [saving, setSaving] = useState(false);

  const handlePrivacyChange = async (value: PrivacySetting) => {
    if (!user) return;
    setPrivacy(value);
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.id), { privacySetting: value });
      setUser({ ...user, privacySetting: value });
    } catch {
      Alert.alert('Error', 'Failed to update privacy setting.');
      setPrivacy(user.privacySetting);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all your data, including all ZenIns and friend connections. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            Alert.alert(
              'Coming Soon',
              'Account deletion is available via our support page at support@zenin.app'
            ),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={{ flex: 1 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Privacy section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy</Text>
          <Text style={styles.sectionSubtext}>
            Choose who can see your ZenIn check-ins by default.
          </Text>
          {PRIVACY_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.option,
                privacy === opt.value && styles.optionSelected,
              ]}
              onPress={() => handlePrivacyChange(opt.value)}
              disabled={saving}
            >
              <View style={styles.optionText}>
                <Text
                  style={[
                    styles.optionLabel,
                    privacy === opt.value && styles.optionLabelSelected,
                  ]}
                >
                  {opt.label}
                </Text>
                <Text style={styles.optionDescription}>{opt.description}</Text>
              </View>
              {privacy === opt.value && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Location note */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location Data</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>
              🔒 ZenIn only uses your location when you explicitly share it with a
              ZenIn post. Location data auto-expires based on your check-in settings.
              We never track your location in the background.
            </Text>
          </View>
        </View>

        {/* Danger zone */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <TouchableOpacity
            style={styles.dangerItem}
            onPress={handleDeleteAccount}
          >
            <Text style={styles.dangerText}>🗑️  Delete Account</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>ZenIn v1.0.0 · Privacy Policy · Terms</Text>
      </ScrollView>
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
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  scroll: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  sectionSubtext: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 12,
    lineHeight: 18,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  optionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '08',
  },
  optionText: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  optionLabelSelected: {
    color: Colors.primary,
  },
  optionDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  checkmark: {
    fontSize: 18,
    color: Colors.primary,
    fontWeight: '700',
    marginLeft: 8,
  },
  infoCard: {
    backgroundColor: Colors.info + '15',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.info + '40',
  },
  infoText: {
    fontSize: 13,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  dangerItem: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1.5,
    borderColor: Colors.error + '55',
  },
  dangerText: {
    fontSize: 15,
    color: Colors.error,
    fontWeight: '600',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 16,
  },
});

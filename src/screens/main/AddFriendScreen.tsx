import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackParamList } from '../../types';
import { Colors } from '../../constants/colors';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { sendFriendRequest } from '../../services/friends';
import { useAuth } from '../../hooks/useAuth';

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'AddFriend'>;
};

export default function AddFriendScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSend = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setEmailError('Please enter an email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    if (trimmedEmail === user?.email) {
      setEmailError("You can't add yourself.");
      return;
    }
    setEmailError('');
    setLoading(true);
    try {
      await sendFriendRequest(user!.id, trimmedEmail);
      setSuccess(true);
      setEmail('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send request.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.hero}>
            <Text style={styles.heroEmoji}>👋</Text>
            <Text style={styles.title}>Add a Friend</Text>
            <Text style={styles.subtitle}>
              Enter their email address to send a connection request.
            </Text>
          </View>

          {success && (
            <View style={styles.successBanner}>
              <Text style={styles.successText}>
                Friend request sent! They&apos;ll see it when they open the app.
              </Text>
            </View>
          )}

          <Input
            label="Friend's Email"
            placeholder="friend@example.com"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setSuccess(false);
            }}
            error={emailError}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
          />

          <Button
            title="Send Request"
            onPress={handleSend}
            loading={loading}
          />

          <Button
            title="Go Back"
            onPress={() => navigation.goBack()}
            variant="ghost"
            style={styles.backBtn}
          />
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
    padding: 24,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 32,
  },
  heroEmoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  successBanner: {
    backgroundColor: Colors.success + '22',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.success + '55',
  },
  successText: {
    color: Colors.success,
    fontWeight: '600',
    fontSize: 14,
    textAlign: 'center',
  },
  backBtn: {
    marginTop: 8,
  },
});

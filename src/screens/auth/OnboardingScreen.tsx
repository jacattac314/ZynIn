import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthStackParamList } from '../../types';
import { Colors } from '../../constants/colors';
import { Button } from '../../components/Button';

const { width } = Dimensions.get('window');

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Onboarding'>;
};

const FEATURES = [
  { emoji: '✨', text: 'Share how you feel with one tap' },
  { emoji: '📍', text: 'Let friends know where you are' },
  { emoji: '🗺️', text: 'See your crew on a live map' },
  { emoji: '🔒', text: 'You control your privacy, always' },
];

export default function OnboardingScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={Colors.gradientCool}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.content}>
          {/* Logo / hero */}
          <View style={styles.hero}>
            <Text style={styles.logo}>🧘</Text>
            <Text style={styles.appName}>ZenIn</Text>
            <Text style={styles.tagline}>
              Broadcast your vibe.{'\n'}Stay connected.
            </Text>
          </View>

          {/* Feature list */}
          <View style={styles.featureList}>
            {FEATURES.map((f, i) => (
              <View key={i} style={styles.featureRow}>
                <Text style={styles.featureEmoji}>{f.emoji}</Text>
                <Text style={styles.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>

          {/* CTA buttons */}
          <View style={styles.actions}>
            <Button
              title="Get Started"
              onPress={() => navigation.navigate('SignUp')}
              style={styles.primaryBtn}
            />
            <Button
              title="I already have an account"
              onPress={() => navigation.navigate('Login')}
              variant="ghost"
              style={styles.ghostBtn}
              textStyle={styles.ghostBtnText}
            />
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  hero: {
    alignItems: 'center',
    paddingTop: 24,
  },
  logo: {
    fontSize: 72,
    marginBottom: 8,
  },
  appName: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.white,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    lineHeight: 26,
    marginTop: 8,
  },
  featureList: {
    gap: 16,
    paddingVertical: 24,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  featureEmoji: {
    fontSize: 24,
    width: 36,
    textAlign: 'center',
  },
  featureText: {
    fontSize: 16,
    color: Colors.white,
    fontWeight: '500',
    flex: 1,
  },
  actions: {
    gap: 8,
    width: width - 56,
  },
  primaryBtn: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  ghostBtn: {},
  ghostBtnText: {
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
});

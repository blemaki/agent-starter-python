import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MoodCheckIn } from '../components/MoodCheckIn';
import { CrisisResourceBanner } from '../components/CrisisResourceBanner';
import { colors, borderRadius, spacing, typography } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

export function HomeScreen({ navigation }: Props) {
  const startSession = () => {
    const roomName = `session-${generateId()}`;
    const identity = `user-${generateId()}`;
    navigation.navigate('Session', {
      roomName,
      identity,
      userName: 'You',
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={typography.heading2}>Good day</Text>
          <Text style={styles.subtitle}>How can I support you today?</Text>
        </View>

        <View style={styles.card}>
          <MoodCheckIn />
        </View>

        <TouchableOpacity
          style={styles.startButton}
          onPress={startSession}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Start a voice session with your wellness companion"
        >
          <Text style={styles.startIcon}>🎙️</Text>
          <Text style={styles.startLabel}>Start Session</Text>
          <Text style={styles.startSub}>Talk to your wellness companion</Text>
        </TouchableOpacity>

        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            Your wellness companion listens without judgment and offers gentle support. It is not a substitute for professional care.
          </Text>
        </View>
      </ScrollView>

      <CrisisResourceBanner />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  subtitle: {
    ...typography.bodyMuted,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  startButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  startIcon: {
    fontSize: 36,
    marginBottom: spacing.xs,
  },
  startLabel: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.surface,
    marginBottom: 4,
  },
  startSub: {
    fontSize: 14,
    color: colors.surface + 'CC',
  },
  infoCard: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  infoText: {
    ...typography.caption,
    textAlign: 'center',
    lineHeight: 20,
  },
});

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, spacing, typography } from '../theme';
import type { MoodLevel } from '../types';

const MOODS: { level: MoodLevel; emoji: string; label: string }[] = [
  { level: 1, emoji: '😔', label: 'Low' },
  { level: 2, emoji: '😕', label: 'Down' },
  { level: 3, emoji: '😐', label: 'Okay' },
  { level: 4, emoji: '🙂', label: 'Good' },
  { level: 5, emoji: '😊', label: 'Great' },
];

const STORAGE_KEY = '@mental_health_mood';

type Props = {
  onSelect?: (level: MoodLevel) => void;
};

export function MoodCheckIn({ onSelect }: Props) {
  const [selected, setSelected] = useState<MoodLevel | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(val => {
      if (val) setSelected(Number(val) as MoodLevel);
    });
  }, []);

  const handleSelect = async (level: MoodLevel) => {
    setSelected(level);
    await AsyncStorage.setItem(STORAGE_KEY, String(level));
    onSelect?.(level);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>How are you feeling today?</Text>
      <View style={styles.row}>
        {MOODS.map(({ level, emoji, label }) => (
          <TouchableOpacity
            key={level}
            style={[styles.option, selected === level && styles.optionSelected]}
            onPress={() => handleSelect(level)}
            accessibilityRole="button"
            accessibilityLabel={label}
          >
            <Text style={styles.emoji}>{emoji}</Text>
            <Text style={[styles.optionLabel, selected === level && styles.optionLabelSelected]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
  },
  label: {
    ...typography.bodyMuted,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  option: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: 12,
  },
  optionSelected: {
    backgroundColor: colors.surfaceAlt,
  },
  emoji: {
    fontSize: 28,
  },
  optionLabel: {
    ...typography.caption,
    marginTop: 4,
  },
  optionLabelSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
});

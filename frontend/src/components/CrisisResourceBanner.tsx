import React from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, spacing, typography } from '../theme';

export function CrisisResourceBanner() {
  const call988 = () => Linking.openURL('tel:988');

  return (
    <View style={styles.container}>
      <Text style={styles.text}>In crisis? </Text>
      <TouchableOpacity onPress={call988} accessibilityRole="button" accessibilityLabel="Call 988 Suicide and Crisis Lifeline">
        <Text style={styles.link}>Call or text 988</Text>
      </TouchableOpacity>
      <Text style={styles.text}> — free, 24/7</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceAlt,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  text: {
    ...typography.caption,
  },
  link: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

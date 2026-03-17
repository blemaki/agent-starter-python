import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, spacing } from '../theme';

type Props = {
  onEnd: () => void;
  localParticipant?: { setMicrophoneEnabled: (enabled: boolean) => Promise<void> } | null;
};

export function SessionControls({ onEnd, localParticipant }: Props) {
  const [muted, setMuted] = useState(false);

  const toggleMute = async () => {
    const next = !muted;
    setMuted(next);
    await localParticipant?.setMicrophoneEnabled(!next);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, muted && styles.buttonActive]}
        onPress={toggleMute}
        accessibilityRole="button"
        accessibilityLabel={muted ? 'Unmute microphone' : 'Mute microphone'}
      >
        <Text style={styles.icon}>{muted ? '🔇' : '🎙️'}</Text>
        <Text style={styles.label}>{muted ? 'Unmute' : 'Mute'}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.endButton]}
        onPress={onEnd}
        accessibilityRole="button"
        accessibilityLabel="End session"
      >
        <Text style={styles.icon}>📵</Text>
        <Text style={[styles.label, styles.endLabel]}>End</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl,
    paddingVertical: spacing.md,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: 40,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    minWidth: 80,
  },
  buttonActive: {
    backgroundColor: colors.accent + '44',
  },
  endButton: {
    backgroundColor: colors.crisis + '22',
  },
  icon: {
    fontSize: 28,
  },
  label: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  endLabel: {
    color: colors.crisis,
  },
});

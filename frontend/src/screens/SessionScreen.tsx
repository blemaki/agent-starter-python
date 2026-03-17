import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConnectionState } from 'livekit-client';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WaveformVisualizer } from '../components/WaveformVisualizer';
import { SessionControls } from '../components/SessionControls';
import { CrisisResourceBanner } from '../components/CrisisResourceBanner';
import { useTokenFetch } from '../hooks/useTokenFetch';
import { useSessionRoom } from '../hooks/useSessionRoom';
import { colors, spacing, typography } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Session'>;

const CONNECTION_LABELS: Record<ConnectionState, string> = {
  [ConnectionState.Disconnected]: 'Disconnected',
  [ConnectionState.Connecting]: 'Connecting…',
  [ConnectionState.Connected]: 'Connected',
  [ConnectionState.Reconnecting]: 'Reconnecting…',
  [ConnectionState.SignalReconnecting]: 'Reconnecting…',
};

export function SessionScreen({ route, navigation }: Props) {
  const { roomName, identity, userName } = route.params;
  const { fetchToken } = useTokenFetch();
  const { connectionState, room, connect, disconnect, error } = useSessionRoom();
  const [isAgentSpeaking, setIsAgentSpeaking] = useState(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const tokenData = await fetchToken(identity, roomName, userName);
        if (mounted) {
          await connect(tokenData.url, tokenData.token);
        }
      } catch {
        // error is surfaced via useSessionRoom / useTokenFetch state
      }
    })();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track agent audio activity for waveform
  useEffect(() => {
    if (!room) return;

    const handleActiveSpeakersChanged = (speakers: unknown[]) => {
      const agentSpeaking = (speakers as Array<{ identity: string }>).some(
        p => p.identity !== identity,
      );
      setIsAgentSpeaking(agentSpeaking);
    };

    room.on('activeSpeakersChanged', handleActiveSpeakersChanged);
    return () => {
      room.off('activeSpeakersChanged', handleActiveSpeakersChanged);
    };
  }, [room, identity]);

  const handleEnd = async () => {
    await disconnect();
    navigation.goBack();
  };

  const isConnected = connectionState === ConnectionState.Connected;
  const statusLabel = CONNECTION_LABELS[connectionState] ?? 'Connecting…';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={typography.heading2}>Session</Text>
          <View style={[styles.statusPill, isConnected && styles.statusPillConnected]}>
            <Text style={[styles.statusText, isConnected && styles.statusTextConnected]}>
              {statusLabel}
            </Text>
          </View>
        </View>

        <View style={styles.visualizerContainer}>
          <View style={styles.agentCircle}>
            <Text style={styles.agentEmoji}>🌿</Text>
          </View>
          <Text style={styles.agentLabel}>
            {isAgentSpeaking ? 'Speaking…' : isConnected ? 'Listening…' : ''}
          </Text>
          <WaveformVisualizer isActive={isAgentSpeaking} />
        </View>

        {error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <SessionControls
          onEnd={handleEnd}
          localParticipant={room?.localParticipant ?? null}
        />
      </View>

      <CrisisResourceBanner />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 99,
    backgroundColor: colors.surfaceAlt,
  },
  statusPillConnected: {
    backgroundColor: colors.success + '33',
  },
  statusText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  statusTextConnected: {
    color: colors.success,
    fontWeight: '600',
  },
  visualizerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
  },
  agentCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 4,
  },
  agentEmoji: {
    fontSize: 52,
  },
  agentLabel: {
    ...typography.bodyMuted,
  },
  errorBanner: {
    backgroundColor: colors.error + '22',
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    textAlign: 'center',
  },
});

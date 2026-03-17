import { useEffect, useRef, useState } from 'react';
import { AudioSession } from '@livekit/react-native';
import { Room, ConnectionState } from 'livekit-client';

type SessionRoomState = {
  connectionState: ConnectionState;
  room: Room | null;
  error: string | null;
};

export function useSessionRoom() {
  const roomRef = useRef<Room | null>(null);
  const [state, setState] = useState<SessionRoomState>({
    connectionState: ConnectionState.Disconnected,
    room: null,
    error: null,
  });

  const connect = async (url: string, token: string) => {
    try {
      await AudioSession.startAudioSession();

      const room = new Room();
      roomRef.current = room;

      room.on('connectionStateChanged', (connectionState: ConnectionState) => {
        setState(prev => ({ ...prev, connectionState }));
      });

      setState(prev => ({ ...prev, room, error: null }));

      await room.connect(url, token, { autoSubscribe: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Connection failed';
      setState(prev => ({ ...prev, error: message }));
      throw err;
    }
  };

  const disconnect = async () => {
    if (roomRef.current) {
      await roomRef.current.disconnect();
      roomRef.current = null;
    }
    await AudioSession.stopAudioSession();
    setState({
      connectionState: ConnectionState.Disconnected,
      room: null,
      error: null,
    });
  };

  useEffect(() => {
    return () => {
      disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ...state, connect, disconnect };
}

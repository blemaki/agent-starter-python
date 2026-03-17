import { useState } from 'react';
import { TOKEN_SERVER_URL } from '../config';
import type { TokenResponse } from '../types';

type TokenFetchState = {
  data: TokenResponse | null;
  loading: boolean;
  error: string | null;
};

export function useTokenFetch() {
  const [state, setState] = useState<TokenFetchState>({
    data: null,
    loading: false,
    error: null,
  });

  const fetchToken = async (
    identity: string,
    roomName: string,
    userName: string,
  ): Promise<TokenResponse> => {
    setState({ data: null, loading: true, error: null });
    try {
      const res = await fetch(`${TOKEN_SERVER_URL}/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identity,
          room_name: roomName,
          user_name: userName,
        }),
      });

      if (!res.ok) {
        throw new Error(`Token fetch failed: ${res.status}`);
      }

      const data: TokenResponse = await res.json();
      setState({ data, loading: false, error: null });
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setState({ data: null, loading: false, error: message });
      throw err;
    }
  };

  return { ...state, fetchToken };
}

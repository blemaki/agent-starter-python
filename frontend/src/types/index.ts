export type RootStackParamList = {
  Splash: undefined;
  Home: undefined;
  Session: { roomName: string; identity: string; userName: string };
};

export type TokenResponse = {
  token: string;
  url: string;
  room_name: string;
};

export type MoodLevel = 1 | 2 | 3 | 4 | 5;

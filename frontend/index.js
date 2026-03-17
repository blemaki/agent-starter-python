import { AppRegistry } from 'react-native';
import { registerGlobals } from '@livekit/react-native';
import App from './src/App';
import { name as appName } from './app.json';

// Required by @livekit/react-native — must be called before any LiveKit usage
registerGlobals();

AppRegistry.registerComponent(appName, () => App);

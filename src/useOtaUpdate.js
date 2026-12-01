import {useEffect, useRef, useState} from 'react';
import {AppState, Platform} from 'react-native';
import * as Updates from 'expo-updates';

// Expo's built-in check (ON_LOAD, no wait) only downloads an update in the background and applies it on the
// NEXT cold start, so players who just switch away and back never get it. This hook also checks on launch and
// whenever the app returns to the foreground (at most every 15 min). If an update arrives while the game is
// still loading it restarts straight into it; otherwise it reports `updateReady` so the app can offer a restart.
const CHECK_EVERY_MS = 15 * 60 * 1000;

export default function useOtaUpdate(gameReady) {
  const [updateReady, setUpdateReady] = useState(false);
  const lastCheck = useRef(0);
  const busy = useRef(false);
  const readyRef = useRef(gameReady);
  readyRef.current = gameReady;

  useEffect(() => {
    if (Platform.OS === 'web' || __DEV__ || !Updates.isEnabled) return undefined;
    const check = async () => {
      if (busy.current || Date.now() - lastCheck.current < CHECK_EVERY_MS) return;
      busy.current = true;
      lastCheck.current = Date.now();
      try {
        const result = await Updates.checkForUpdateAsync();
        if (!result.isAvailable) return;
        const fetched = await Updates.fetchUpdateAsync();
        if (!fetched.isNew) return;
        if (!readyRef.current) await Updates.reloadAsync();
        else setUpdateReady(true);
      } catch (e) {
        lastCheck.current = 0; // offline or server error: try again on the next foreground
      } finally {
        busy.current = false;
      }
    };
    check();
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') check();
    });
    return () => sub.remove();
  }, []);

  const restart = () => Updates.reloadAsync().catch(() => {});
  return {updateReady, restart};
}

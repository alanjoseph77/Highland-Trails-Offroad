import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AppState, BackHandler, Image, Pressable, StyleSheet, Text, View} from 'react-native';
import html from '../src/game.generated';
import sounds from '../src/sounds.generated';
import GameViewport from '../src/GameViewport';
import MissionsScreen from '../src/MissionsScreen';
import {missionById} from '../src/missions';
import useOtaUpdate from '../src/useOtaUpdate';

const loadingBackground = require('../assets/loading-highlands.jpg');
// Missions run the game inside a frame with id "game"; target that document when it exists.
const target = "var F=document.getElementById('game'),D=(F&&F.contentDocument)||document,W=(F&&F.contentWindow)||window;";
const release = target + "D.querySelectorAll('[data-key]').forEach(b=>b.dispatchEvent(new W.PointerEvent('pointercancel',{bubbles:true})));";
const pauseScript = release + "if(D.getElementById('pause')?.textContent.trim()==='Pause')D.getElementById('pause').click();true;";
const resumeScript = target + "if(D.getElementById('pause')?.textContent.trim()==='Resume')D.getElementById('pause').click();true;";
const unlockScript = target + 'W.__htUnlockMusic&&W.__htUnlockMusic();true;';

/* SOUND_CHUNKS_START */
function* soundChunks(assets, chunkSize) {
  for (const [name, dataUrl] of Object.entries(assets)) {
    for (let offset = 0; offset < dataUrl.length; offset += chunkSize) {
      yield {name, chunk: dataUrl.slice(offset, offset + chunkSize), done: offset + chunkSize >= dataUrl.length};
    }
  }
}
/* SOUND_CHUNKS_END */

export default function Game() {
  const game = useRef(null);
  const garageSnapshot = useRef(null);
  const activeViewKey = useRef(0);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(6);
  const [progressLabel, setProgressLabel] = useState('');
  const [error, setError] = useState('');
  const [menu, setMenu] = useState(false);
  const [appActive, setAppActive] = useState(true);
  const [key, setKey] = useState(0);
  activeViewKey.current = key;
  const [screen, setScreen] = useState('game'); // 'game' | 'missions'
  const [playing, setPlaying] = useState(null); // mission id while a mission is running
  const {updateReady, restart} = useOtaUpdate(ready);
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const menuRef = useRef(menu);
  menuRef.current = menu;

  const mission = playing ? missionById(playing) : null;
  const viewHtml = useMemo(() => {
    const seed = JSON.stringify(garageSnapshot.current).replace(/</g, '\\u003c');
    const page = mission ? mission.build(html) : html;
    return page.replace('<head>', '<head><script>window.__HT_GARAGE_SEED='+seed+';</script>');
  }, [mission, key]);

  const pause = () => game.current?.injectJavaScript(pauseScript);
  const resume = () => game.current?.injectJavaScript(resumeScript);

  useEffect(() => {
    const appState = AppState.addEventListener('change', state => {
      const active = state === 'active';
      setAppActive(active);
      if (!active) pause();
    });
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screenRef.current === 'missions') {
        setScreen('game');
        resume();
        return true;
      }
      if (menuRef.current) {
        setMenu(false);
        resume();
        return true;
      }
      pause();
      setMenu(true);
      return true;
    });
    return () => {
      appState.remove();
      back.remove();
    };
  }, []);

  useEffect(() => {
    if (ready || error) return;
    const timeout = setTimeout(() => setError('The game is taking too long to initialize. Retry or restart the app.'), 90000);
    const tick = setInterval(() => {
      setProgress(p => (p < 92 ? p + (p < 40 ? 2 : p < 75 ? 1 : 0.4) : p));
    }, 350);
    return () => { clearTimeout(timeout); clearInterval(tick); };
  }, [ready, error, key]);

  const handleProgress = useCallback((pct, label) => {
    setProgress(prev => Math.max(prev, Math.min(99, pct || 0)));
    if (label) setProgressLabel(label);
  }, []);

  const handleReady = useCallback(() => {
    setProgress(100);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const chunks = soundChunks(sounds, 200000);
    const timer = setInterval(() => {
      if (cancelled) { clearInterval(timer); return; }
      if (!game.current) return;
      const next = chunks.next();
      if (next.done) { clearInterval(timer); return; }
      const {name, chunk, done} = next.value;
      game.current.injectJavaScript(`${target}(W.__htSoundChunk||window.__htSoundChunk)?.(${JSON.stringify(name)},${JSON.stringify(chunk)},${done});true;`);
    }, 20);
    return () => { cancelled = true; clearInterval(timer); };
  }, [ready, key]);

  const reload = () => {
    setReady(false);
    setProgress(6);
    setProgressLabel('');
    setError('');
    setMenu(false);
    setKey(value => value + 1);
  };
  const openMissions = () => {
    pause();
    setMenu(false);
    setScreen('missions');
  };
  const playMission = id => {
    setPlaying(id);
    setScreen('game');
    reload();
  };
  const exitMission = () => {
    const world = !!missionById(playing)?.world;
    setPlaying(null);
    setScreen(world ? 'game' : 'missions');
    reload();
  };
  const onGameMessage = message => {
    if (activeViewKey.current !== key) return;
    if (message.startsWith('garageState:')) {
      try {
        const state=JSON.parse(message.slice(12));
        const revision=s=>Number.isSafeInteger(s?.revision)&&s.revision>=0?s.revision:0;
        if(state?.version===1&&Array.isArray(state.custom)&&Number.isInteger(state.selected)&&state.selected>=0&&state.selected<state.custom.length&&revision(state)>=revision(garageSnapshot.current))garageSnapshot.current=state;
      } catch {}
      return;
    }
    if (message === 'missions') openMissions();
    if (message === 'exitMission') exitMission();
    if (message.startsWith('nextMission:') && missionById(message.slice(12))) playMission(message.slice(12));
  };

  const content = error ? <>
    <Text style={styles.text}>{error}</Text>
    <Pressable style={styles.button} onPress={reload}><Text style={styles.buttonText}>RETRY</Text></Pressable>
    {playing && <Pressable style={styles.button} onPress={exitMission}><Text style={styles.buttonText}>{missionById(playing)?.world ? 'BACK TO GARAGE' : 'BACK TO MISSIONS'}</Text></Pressable>}
  </> : menu ? <>
    <Pressable style={styles.button} onPress={() => {
      setMenu(false);
      resume();
    }}><Text style={styles.buttonText}>{playing ? 'RETURN TO MISSION' : 'RETURN TO GAME'}</Text></Pressable>
    {playing
      ? <Pressable style={styles.button} onPress={exitMission}><Text style={styles.buttonText}>EXIT MISSION</Text></Pressable>
      : <>
        <Pressable style={styles.button} onPress={openMissions}><Text style={styles.buttonText}>MISSIONS</Text></Pressable>
        <Pressable style={styles.button} onPress={reload}><Text style={styles.buttonText}>RESTART / GARAGE</Text></Pressable>
      </>}
    {updateReady && <Pressable style={[styles.button, styles.updateButton]} onPress={restart}><Text style={styles.buttonText}>INSTALL UPDATE & RESTART</Text></Pressable>}
    <Pressable style={styles.button} onPress={() => BackHandler.exitApp()}><Text style={styles.buttonText}>EXIT GAME</Text></Pressable>
  </> : <>
    <Text style={styles.pct}>{Math.min(100, Math.round(progress))}%</Text>
    <View style={styles.barTrack}><View style={[styles.barFill, {width: `${Math.min(100, Math.round(progress))}%`}]}/></View>
    <Text style={styles.text}>{progressLabel || (mission ? mission.loading : 'Preparing vehicles and terrain…')}</Text>
    <Text style={styles.hint}>{mission ? 'Loading mission scene' : 'Loading Highland Trails expedition'}</Text>
  </>;

  return <View style={styles.root} onTouchStart={() => game.current?.injectJavaScript(unlockScript)} onResponderRelease={() => game.current?.injectJavaScript(unlockScript)}>
    <GameViewport key={key} ref={game} html={viewHtml} style={styles.root} onReady={handleReady} onProgress={handleProgress} onError={message => setError(message)} onMessage={onGameMessage}/>
    {(!ready || error || menu) && <View style={styles.overlay}>
      {appActive && <Image source={loadingBackground} resizeMode="cover" style={styles.overlayImage}/>}
      <View style={styles.overlayShade}>
        <Text style={styles.brand}>HIGHLAND TRAILS</Text>
        <Text style={styles.subtitle}>{mission ? `MISSION ${mission.number} · ${mission.title.toUpperCase()}` : 'OFF-ROAD EXPEDITION'}</Text>
        {content}
      </View>
    </View>}
    {updateReady && ready && !error && !menu && screen === 'game' && <Pressable style={styles.updateBanner} onPress={restart}>
      <Text style={styles.updateText}>New update ready · TAP TO RESTART</Text>
    </Pressable>}
    {screen === 'missions' && ready && !error && !menu && <MissionsScreen onPlay={playMission} onBack={() => {
      setScreen('game');
      resume();
    }}/>}
  </View>;
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#101e26'},
  overlay: {...StyleSheet.absoluteFillObject, backgroundColor: '#061218'},
  overlayImage: {...StyleSheet.absoluteFillObject, width: '100%', height: '100%'},
  overlayShade: {...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 28, backgroundColor: 'rgba(6, 18, 24, 0.52)'},
  brand: {fontSize: 32, fontWeight: '900', letterSpacing: 4, color: '#fff2d9', textAlign: 'center', textShadowColor: 'rgba(0,0,0,.85)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 8},
  subtitle: {color: '#f0be72', letterSpacing: 5, fontSize: 12, textAlign: 'center', textShadowColor: 'rgba(0,0,0,.85)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 8},
  text: {color: '#fff', fontSize: 14, textAlign: 'center', maxWidth: 360, textShadowColor: 'rgba(0,0,0,.85)', textShadowOffset: {width: 0, height: 1}, textShadowRadius: 5},
  pct: {color: '#f0be72', fontSize: 30, fontWeight: '900', letterSpacing: 1, fontVariant: ['tabular-nums'], textShadowColor: 'rgba(0,0,0,.9)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 6},
  barTrack: {width: 240, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(240,190,114,0.45)'},
  barFill: {height: '100%', backgroundColor: '#f0be72', borderRadius: 999},
  hint: {color: '#e1e8df', fontSize: 12, textAlign: 'center'},
  button: {backgroundColor: 'rgba(40, 66, 57, .94)', borderColor: '#f0be72', borderWidth: 1, borderRadius: 8, padding: 12, minWidth: 220, alignItems: 'center'},
  buttonText: {color: '#fff', fontSize: 14, fontWeight: '700'},
  updateButton: {backgroundColor: 'rgba(122, 84, 24, .95)'},
  updateBanner: {position: 'absolute', top: 12, alignSelf: 'center', zIndex: 25, backgroundColor: 'rgba(23, 37, 33, .95)', borderColor: '#f0be72', borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 7},
  updateText: {color: '#f0be72', fontSize: 12, fontWeight: '700', letterSpacing: 1},
});

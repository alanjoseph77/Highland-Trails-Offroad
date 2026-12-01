import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ActivityIndicator, AppState, BackHandler, Image, Pressable, StyleSheet, Text, View} from 'react-native';
import html from '../src/game.generated';
import sounds from '../src/sounds.generated';
import GameViewport from '../src/GameViewport';
import MissionsScreen from '../src/MissionsScreen';
import {missionById} from '../src/missions';
import useOtaUpdate from '../src/useOtaUpdate';

const loadingBackground = require('../assets/loading-highlands.png');
// Missions run the game inside a frame with id "game"; target that document when it exists.
const target = "var F=document.getElementById('game'),D=(F&&F.contentDocument)||document,W=(F&&F.contentWindow)||window;";
const release = target + "D.querySelectorAll('[data-key]').forEach(b=>b.dispatchEvent(new W.PointerEvent('pointercancel',{bubbles:true})));";
const pauseScript = release + "if(D.getElementById('pause')?.textContent.trim()==='Pause')D.getElementById('pause').click();true;";
const resumeScript = target + "if(D.getElementById('pause')?.textContent.trim()==='Resume')D.getElementById('pause').click();true;";
const unlockScript = target + 'W.__htUnlockMusic&&W.__htUnlockMusic();true;';

export default function Game() {
  const game = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [menu, setMenu] = useState(false);
  const [key, setKey] = useState(0);
  const [screen, setScreen] = useState('game'); // 'game' | 'missions'
  const [playing, setPlaying] = useState(null); // mission id while a mission is running
  const {updateReady, restart} = useOtaUpdate(ready);
  const screenRef = useRef(screen);
  screenRef.current = screen;

  const mission = playing ? missionById(playing) : null;
  const viewHtml = useMemo(() => (mission ? mission.build(html) : html), [mission]);

  const pause = () => game.current?.injectJavaScript(pauseScript);
  const resume = () => game.current?.injectJavaScript(resumeScript);

  useEffect(() => {
    const appState = AppState.addEventListener('change', state => {
      if (state !== 'active') pause();
    });
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screenRef.current === 'missions') {
        setScreen('game');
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
    return () => clearTimeout(timeout);
  }, [ready, error, key]);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const entries = Object.entries(sounds);
    const chunkSize = 200000;
    const queue = [];
    for (const [name, dataUrl] of entries) {
      for (let i = 0; i < dataUrl.length; i += chunkSize) {
        const chunk = dataUrl.slice(i, i + chunkSize);
        const done = i + chunkSize >= dataUrl.length;
        queue.push(`window.__htSoundChunk&&window.__htSoundChunk(${JSON.stringify(name)},${JSON.stringify(chunk)},${done});true;`);
      }
    }
    let idx = 0;
    const timer = setInterval(() => {
      if (cancelled || idx >= queue.length) { clearInterval(timer); return; }
      game.current?.injectJavaScript(queue[idx++]);
    }, 60);
    return () => { cancelled = true; clearInterval(timer); };
  }, [ready, key]);

  const reload = () => {
    setReady(false);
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
    setPlaying(null);
    setScreen('missions');
    reload();
  };
  const onGameMessage = message => {
    if (message === 'missions') openMissions();
    if (message === 'exitMission') exitMission();
  };

  const content = error ? <>
    <Text style={styles.text}>{error}</Text>
    <Pressable style={styles.button} onPress={reload}><Text style={styles.buttonText}>RETRY</Text></Pressable>
    {playing && <Pressable style={styles.button} onPress={exitMission}><Text style={styles.buttonText}>BACK TO MISSIONS</Text></Pressable>}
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
    <ActivityIndicator color="#f0be72" size="large"/>
    <Text style={styles.text}>{mission ? mission.loading : 'Preparing vehicles and terrain…'}</Text>
    <Text style={styles.hint}>{mission ? 'Loading the mission on your offline game build' : 'Loading the Highland Trails expedition'}</Text>
  </>;

  return <View style={styles.root} onTouchStart={() => game.current?.injectJavaScript(unlockScript)} onResponderRelease={() => game.current?.injectJavaScript(unlockScript)}>
    <GameViewport key={key} ref={game} html={viewHtml} style={styles.root} onReady={() => setReady(true)} onError={message => setError(message)} onMessage={onGameMessage}/>
    {(!ready || error || menu) && <View style={styles.overlay}>
      <Image source={loadingBackground} resizeMode="cover" style={styles.overlayImage}/>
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
  hint: {color: '#e1e8df', fontSize: 12, textAlign: 'center'},
  button: {backgroundColor: 'rgba(40, 66, 57, .94)', borderColor: '#f0be72', borderWidth: 1, borderRadius: 8, padding: 12, minWidth: 220, alignItems: 'center'},
  buttonText: {color: '#fff', fontSize: 14, fontWeight: '700'},
  updateButton: {backgroundColor: 'rgba(122, 84, 24, .95)'},
  updateBanner: {position: 'absolute', bottom: 10, alignSelf: 'center', backgroundColor: 'rgba(23, 37, 33, .92)', borderColor: '#f0be72', borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6},
  updateText: {color: '#f0be72', fontSize: 12, fontWeight: '700', letterSpacing: 1},
});

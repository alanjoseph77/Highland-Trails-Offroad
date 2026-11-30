import React, {useEffect, useRef, useState} from 'react';
import {ActivityIndicator, AppState, BackHandler, ImageBackground, Pressable, StyleSheet, Text, View} from 'react-native';
import html from '../src/game.generated';
import GameViewport from '../src/GameViewport';

const loadingBackground = require('../assets/loading-highlands.png');
const release = "document.querySelectorAll('[data-key]').forEach(b=>b.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true})));";

export default function Game() {
  const game = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [menu, setMenu] = useState(false);
  const [key, setKey] = useState(0);

  const pause = () => game.current?.injectJavaScript(release + "if(document.getElementById('pause')?.textContent.trim()==='Pause')document.getElementById('pause').click();true;");

  useEffect(() => {
    const appState = AppState.addEventListener('change', state => {
      if (state !== 'active') pause();
    });
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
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

  const restart = () => {
    setReady(false);
    setError('');
    setMenu(false);
    setKey(value => value + 1);
  };

  const content = error ? <>
    <Text style={styles.text}>{error}</Text>
    <Pressable style={styles.button} onPress={restart}><Text style={styles.buttonText}>RETRY</Text></Pressable>
  </> : menu ? <>
    <Pressable style={styles.button} onPress={() => {
      setMenu(false);
      game.current?.injectJavaScript("if(document.getElementById('pause')?.textContent.trim()==='Resume')document.getElementById('pause').click();true;");
    }}><Text style={styles.buttonText}>RETURN TO GAME</Text></Pressable>
    <Pressable style={styles.button} onPress={restart}><Text style={styles.buttonText}>RESTART / GARAGE</Text></Pressable>
    <Pressable style={styles.button} onPress={() => BackHandler.exitApp()}><Text style={styles.buttonText}>EXIT GAME</Text></Pressable>
  </> : <>
    <ActivityIndicator color="#f0be72" size="large"/>
    <Text style={styles.text}>Preparing vehicles and terrain…</Text>
    <Text style={styles.hint}>Loading the Highland Trails expedition</Text>
  </>;

  return <View style={styles.root} onTouchStart={() => game.current?.injectJavaScript('window.__htUnlockMusic&&window.__htUnlockMusic();true;')} onResponderRelease={() => game.current?.injectJavaScript('window.__htUnlockMusic&&window.__htUnlockMusic();true;')}>
    <GameViewport key={key} ref={game} html={html} style={styles.root} onReady={() => setReady(true)} onError={message => setError(message)}/>
    {(!ready || error || menu) && <ImageBackground source={loadingBackground} resizeMode="cover" style={styles.overlay} imageStyle={styles.overlayImage}>
      <View style={styles.overlayShade}>
        <Text style={styles.brand}>HIGHLAND TRAILS</Text>
        <Text style={styles.subtitle}>OFF-ROAD EXPEDITION</Text>
        {content}
      </View>
    </ImageBackground>}
  </View>;
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#101e26'},
  overlay: {...StyleSheet.absoluteFillObject, width: '100%', height: '100%'},
  overlayImage: {width: '100%', height: '100%', opacity: 1},
  overlayShade: {...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 28, backgroundColor: 'rgba(6, 18, 24, 0.52)'},
  brand: {fontSize: 32, fontWeight: '900', letterSpacing: 4, color: '#fff2d9', textAlign: 'center', textShadowColor: 'rgba(0,0,0,.85)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 8},
  subtitle: {color: '#f0be72', letterSpacing: 5, fontSize: 12, textAlign: 'center', textShadowColor: 'rgba(0,0,0,.85)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 8},
  text: {color: '#fff', fontSize: 14, textAlign: 'center', maxWidth: 360, textShadowColor: 'rgba(0,0,0,.85)', textShadowOffset: {width: 0, height: 1}, textShadowRadius: 5},
  hint: {color: '#e1e8df', fontSize: 12, textAlign: 'center'},
  button: {backgroundColor: 'rgba(40, 66, 57, .94)', borderColor: '#f0be72', borderWidth: 1, borderRadius: 8, padding: 12, minWidth: 220, alignItems: 'center'},
  buttonText: {color: '#fff', fontSize: 14, fontWeight: '700'},
});

import React, {forwardRef, useImperativeHandle, useRef} from 'react';
import {WebView} from 'react-native-webview';

const bridge = `(function(){var fail=function(m){if(!document.getElementById('loading')?.hidden)window.ReactNativeWebView.postMessage('HT_ERROR:'+(m||'Init error'))};window.addEventListener('error',function(e){fail(e&&e.message)});window.addEventListener('unhandledrejection',function(e){fail(e&&e.reason&&(e.reason.message||String(e.reason)))});var t=setInterval(function(){var el=document.getElementById('loading');if(el&&el.hidden){clearInterval(t);window.ReactNativeWebView.postMessage('HT_READY')}},250)})();true;`;

const GameViewport = forwardRef(function GameViewport({html, onReady, onError, onMessage, style}, ref) {
  const webView = useRef(null);
  useImperativeHandle(ref, () => ({
    injectJavaScript: script => webView.current?.injectJavaScript(script),
  }));

  const reportError = event => {
    const details = event?.nativeEvent?.description || event?.nativeEvent?.domain;
    onError(details ? `WebView error: ${details}` : 'Unable to load the game.');
  };

  return <WebView ref={webView} source={{html}} originWhitelist={['*']} javaScriptEnabled domStorageEnabled mediaPlaybackRequiresUserGesture={false} scrollEnabled={false} overScrollMode="never" androidLayerType="hardware" style={style} onError={reportError} onRenderProcessGone={() => onError('The graphics process stopped. Restart the game to try again.')} onMessage={event => {
    if (event.nativeEvent.data === 'HT_READY') onReady();
    if (String(event.nativeEvent.data).startsWith('HT_ERROR')) onError(String(event.nativeEvent.data).slice(9) || 'The 3D scene could not initialize.');
    if (event.nativeEvent.data === 'HT_MISSIONS') onMessage?.('missions');
    if (event.nativeEvent.data === 'HT_EXIT_MISSION') onMessage?.('exitMission');
  }} injectedJavaScriptBeforeContentLoaded={bridge}/>;
});

export default GameViewport;

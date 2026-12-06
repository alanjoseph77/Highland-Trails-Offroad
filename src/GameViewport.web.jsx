import React, {forwardRef, useEffect, useImperativeHandle, useMemo, useRef} from 'react';

const bridge = `<script>(function(){var send=function(type){window.parent.postMessage({source:'highland-trails',type:type},'*')};window.addEventListener('error',function(){send('error')});var t=setInterval(function(){var el=document.getElementById('loading');if(el&&el.hidden){clearInterval(t);send('ready')}},250)})();</script>`;

const GameViewport = forwardRef(function GameViewport({html, onReady, onError, onProgress, onMessage, style}, ref) {
  const frame = useRef(null);
  const srcDoc = useMemo(() => html.replace('</head>', `${bridge}</head>`), [html]);

  useEffect(() => {
    const unlock = () => frame.current?.contentWindow?.__htUnlockMusic?.();
    const receive = event => {
      if (event.source !== frame.current?.contentWindow || event.data?.source !== 'highland-trails') return;
      if (event.data.type === 'garageState') onMessage?.('garageState:' + JSON.stringify(event.data.state));
      if (event.data.type === 'ready') onReady();
      if (event.data.type === 'progress') onProgress?.(Number(event.data.pct) || 0, event.data.label || '');
      if (event.data.type === 'error') onError();
      if (event.data.type === 'missions' || event.data.type === 'exitMission') onMessage?.(event.data.type);
      if (event.data.type === 'nextMission' && event.data.id) onMessage?.('nextMission:' + event.data.id);
    };
    window.addEventListener('message', receive);
    window.addEventListener('pointerdown', unlock, {capture: true, passive: true});
    window.addEventListener('keydown', unlock, {capture: true, passive: true});
    return () => {
      window.removeEventListener('message', receive);
      window.removeEventListener('pointerdown', unlock, {capture: true});
      window.removeEventListener('keydown', unlock, {capture: true});
    };
  }, [onReady, onError, onProgress, onMessage]);

  useImperativeHandle(ref, () => ({
    injectJavaScript: script => {
      try {
        frame.current?.contentWindow?.eval(script);
      } catch {
        onError();
      }
    },
  }));

  return <iframe ref={frame} title="Highland Trails game" srcDoc={srcDoc} onError={onError} style={{...style, border: 0, display: 'block', height: '100%', width: '100%'}}/>;
});

export default GameViewport;

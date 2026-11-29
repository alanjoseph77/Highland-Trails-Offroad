import React,{useRef,useEffect} from 'react';
import {AppState,View} from 'react-native';
import {WebView} from 'react-native-webview';
import html from '../src/game.generated';
export default function Game(){const ref=useRef(null);useEffect(()=>{const sub=AppState.addEventListener('change',s=>{if(s!=='active')ref.current?.injectJavaScript("document.querySelectorAll('[data-key]').forEach(b=>b.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true})));true;");});return()=>sub.remove()},[]);return <View style={{flex:1,backgroundColor:'#18211e'}}><WebView ref={ref} source={{html}} originWhitelist={['*']} javaScriptEnabled domStorageEnabled scrollEnabled={false} overScrollMode="never" androidLayerType="hardware" style={{flex:1,backgroundColor:'#18211e'}}/></View>}

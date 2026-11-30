import React,{useRef,useEffect,useState} from 'react';
import {AppState,View,Text,Pressable,StyleSheet,BackHandler,ActivityIndicator} from 'react-native';
import html from '../src/game.generated';
import GameViewport from '../src/GameViewport';
const release="document.querySelectorAll('[data-key]').forEach(b=>b.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true})));";
export default function Game(){
 const ref=useRef(null);const [ready,setReady]=useState(false),[error,setError]=useState(''),[menu,setMenu]=useState(false),[key,setKey]=useState(0);
 const pause=()=>ref.current?.injectJavaScript(release+"if(document.getElementById('pause')?.textContent.trim()==='Pause')document.getElementById('pause').click();true;");
 useEffect(()=>{const sub=AppState.addEventListener('change',s=>{if(s!=='active')pause()});const back=BackHandler.addEventListener('hardwareBackPress',()=>{pause();setMenu(true);return true});return()=>{sub.remove();back.remove()}},[]);
 useEffect(()=>{if(ready||error)return;const t=setTimeout(()=>setError('The game is taking too long to initialize. Retry or restart the app.'),90000);return()=>clearTimeout(t)},[ready,error,key]);
 const restart=()=>{setReady(false);setError('');setMenu(false);setKey(k=>k+1)};
 return <View style={s.root}><GameViewport key={key} ref={ref} html={html} style={s.root} onReady={()=>setReady(true)} onError={()=>setError('Unable to load the game.')}/>
 {(!ready||error||menu)&&<View style={s.overlay}><Text style={s.brand}>HIGHLAND TRAILS</Text><Text style={s.sub}>OFF-ROAD EXPEDITION</Text>{error?<><Text style={s.text}>{error}</Text><Pressable style={s.button} onPress={restart}><Text style={s.text}>RETRY</Text></Pressable></>:menu?<><Pressable style={s.button} onPress={()=>{setMenu(false);ref.current?.injectJavaScript("if(document.getElementById('pause')?.textContent.trim()==='Resume')document.getElementById('pause').click();true;")}}><Text style={s.text}>RETURN TO GAME</Text></Pressable><Pressable style={s.button} onPress={restart}><Text style={s.text}>RESTART / GARAGE</Text></Pressable><Pressable style={s.button} onPress={()=>BackHandler.exitApp()}><Text style={s.text}>EXIT GAME</Text></Pressable></>:<><ActivityIndicator color="#d9ad70" size="large"/><Text style={s.text}>Preparing vehicles and terrain…</Text></>}</View>}</View>
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#101e26'},overlay:{...StyleSheet.absoluteFillObject,backgroundColor:'#101e26',alignItems:'center',justifyContent:'center',gap:12},brand:{fontSize:32,fontWeight:'900',letterSpacing:4,color:'#f5e5cc'},sub:{color:'#d9ad70',letterSpacing:5,fontSize:12},text:{color:'#fff',fontSize:14,textAlign:'center'},button:{backgroundColor:'#35483e',borderRadius:8,padding:12,minWidth:220}});

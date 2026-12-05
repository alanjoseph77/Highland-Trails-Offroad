// Highland Trails garage overlay. DOM/WebView only; no rendering or physics dependencies.
const paths = {
 garage:'<path d="M3 10 12 3l9 7v11H3zM7 21V12h10v9M7 16h10"/>',
 explore:'<path d="m2 20 8-15 4 7 3-4 5 12zM7 11l3 3 3-3"/>',
 missions:'<path d="M5 22V3m0 2c6-6 9 5 15 0v11c-6 5-9-6-15 0"/>',
 multiplayer:'<circle cx="12" cy="7" r="3"/><path d="M6 20v-3a6 6 0 0 1 12 0v3M3 8a3 3 0 0 0 0 6m18-6a3 3 0 0 1 0 6M1 20v-2m22 2v-2"/>',
 continue:'<path d="M4 3h14l3 3v15H3V3zM7 3v7h10V3M7 21v-7h10v7"/>',
 paint:'<path d="m4 4 10 10m-8 4 8-8 5 5-8 8-5-5ZM13 4l7 7M15 2l7 7"/>',
 upgrades:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>',
 parts:'<path d="M21 3a6 6 0 0 1-7 8L5 21l-3-3 10-9a6 6 0 0 1 8-7l-4 4 2 2z"/>',
 interior:'<path d="m9 3 5 1-2 7-5 2v4h13v4H5L3 17l3-7z"/>',
 settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>',
 profile:'<circle cx="12" cy="8" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2"/>',
 bell:'<path d="M4 17h16l-2-4V8a6 6 0 0 0-12 0v5zM9 20h6"/>',
 left:'<path d="m15 4-8 8 8 8"/>',right:'<path d="m9 4 8 8-8 8"/>',
 customize:'<path d="M3 5h18M3 12h18M3 19h18M8 2v6m8 1v6M10 16v6"/>',
 play:'<path d="m6 3 15 9-15 9z" fill="currentColor" stroke="none"/>'
};
const icon=(name)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||'')+'</svg>';
const CSS=String.raw`
.ht-garage-ui{--gold:#f0ad47;--fg:#f4f1ea;--muted:#b6b5af;position:absolute;inset:0;z-index:5;color:var(--fg);font:600 14px/1.3 system-ui,sans-serif;pointer-events:none;container-type:size;isolation:isolate;overflow:hidden}
.ht-garage-ui *{box-sizing:border-box}.ht-garage-ui button{font:inherit;color:inherit;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none}.ht-garage-ui button:focus-visible{outline:2px solid #fff;outline-offset:3px}.ht-garage-ui button:disabled{opacity:.32;cursor:default}.ht-garage-ui svg{width:22px;height:22px;flex:none}.ht-garage-ui button:not(:disabled):active{filter:brightness(1.22)}
.ht-garage-ui .ht-shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#080909e8,transparent 36%,transparent 72%,#08090970),linear-gradient(0deg,#080909e8,transparent 35%,transparent 85%,#080909b0)}
.ht-garage-ui .ht-top{position:absolute;inset:0 0 auto;display:flex;align-items:center;gap:15px;height:11%;min-height:42px;padding:0 3%;border-bottom:1px solid #ffffff22;background:#090b0caa}
.ht-garage-ui .ht-brand{font-style:italic;font-size:clamp(13px,2.2cqw,30px);font-weight:950;letter-spacing:.035em;white-space:nowrap}.ht-garage-ui .ht-brand b{color:var(--gold)}.ht-garage-ui .ht-brand small{display:block;font-style:normal;font-size:.39em;letter-spacing:.29em;text-align:center;font-weight:600}.ht-garage-ui .ht-heading{display:flex;align-items:center;gap:8px;border-left:1px solid #ffffff33;padding-left:15px;letter-spacing:.15em}.ht-garage-ui .ht-utilities{margin-left:auto;display:flex;gap:7px;align-items:center}
.ht-garage-ui .ht-icon-btn,.ht-garage-ui .ht-action,.ht-garage-ui .ht-arrow{display:flex;align-items:center;justify-content:center;gap:9px;border:1px solid #ffffff55;background:#101313c9;border-radius:8px;min-height:44px}.ht-garage-ui .ht-icon-btn{width:44px;padding:0}.ht-garage-ui .ht-profile{padding:0 12px;width:auto;max-width:140px}.ht-garage-ui .ht-profile span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ht-garage-ui .ht-info{position:absolute;top:18%;left:3%;width:26%;max-width:340px}.ht-garage-ui .ht-eyebrow{color:var(--gold);font-size:clamp(9px,1.15cqw,15px);letter-spacing:.24em;text-transform:uppercase}.ht-garage-ui .ht-name{font-size:clamp(22px,4.1cqw,56px);font-weight:950;font-style:italic;line-height:.95;text-transform:uppercase;overflow-wrap:anywhere;margin:10px 0 6px;border-left:4px solid var(--gold);padding-left:10px}.ht-garage-ui .ht-description{color:#deded8;font-weight:500;font-size:clamp(10px,1.2cqw,16px)}
.ht-garage-ui .ht-stats{display:grid;gap:11px;margin:18px 0}.ht-garage-ui .ht-stat{display:grid;grid-template-columns:minmax(55px,1fr) 1.4fr 34px;gap:8px;align-items:center;font-size:clamp(10px,1.15cqw,14px)}.ht-garage-ui .ht-stat-track{height:7px;background:#ffffff1f;overflow:hidden;transform:skewX(-14deg)}.ht-garage-ui .ht-stat-fill{height:100%;background:repeating-linear-gradient(110deg,#efad48 0 9px,#8e5b25 9px 11px);transition:width .2s}.ht-garage-ui .ht-stat-value{text-align:right;font-variant-numeric:tabular-nums}.ht-garage-ui .ht-customize{color:var(--gold);border-color:#e7a752;padding:0 13px;justify-content:space-between;width:100%;max-width:255px}
.ht-garage-ui .ht-side{position:absolute;right:3%;top:23%;width:15%;max-width:190px;display:grid;gap:10px}.ht-garage-ui .ht-side .ht-action{justify-content:flex-start;padding:0 14px;text-transform:uppercase;min-height:52px;font-size:clamp(10px,1.25cqw,16px)}.ht-garage-ui .ht-action[aria-pressed="true"]{border-color:var(--gold);color:var(--gold);background:#3c2a16dc}
.ht-garage-ui .ht-selector{position:absolute;left:29%;right:19%;bottom:15%;display:flex;justify-content:center;align-items:center;gap:8px}.ht-garage-ui .ht-arrow{width:46px;min-height:46px;border-radius:50%;flex:none}.ht-garage-ui .ht-cards{display:flex;gap:7px;flex:1;min-width:0;max-width:550px}.ht-garage-ui .ht-car{width:0;flex:1;min-height:52px;max-height:95px;aspect-ratio:1.9;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;border:1px solid #ffffff42;background:#0b0e0edb;border-radius:7px;padding:6px;font-size:clamp(9px,1cqw,13px);text-align:center}.ht-garage-ui .ht-car img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}.ht-garage-ui .ht-car.has-image span{position:absolute;bottom:0;left:0;right:0;background:#080909aa;font-size:10px}.ht-garage-ui .ht-car[aria-pressed="true"]{border:2px solid var(--gold);box-shadow:0 0 12px #f0ad4744}.ht-garage-ui .ht-count{position:absolute;left:83%;bottom:18%;color:var(--gold);font-variant-numeric:tabular-nums;white-space:nowrap;font-size:clamp(10px,1.4cqw,18px)}
.ht-garage-ui .ht-bottom{position:absolute;inset:auto 0 0;min-height:54px;height:13%;background:#080909ef;border-top:1px solid #ffffff3b;display:flex;align-items:stretch;padding:5px 2.5%;gap:2px}.ht-garage-ui .ht-nav{display:flex;align-items:stretch;flex:1;min-width:0}.ht-garage-ui .ht-nav button{flex:1;min-width:0;border:0;border-bottom:3px solid transparent;background:transparent;display:flex;flex-direction:column;gap:4px;align-items:center;justify-content:center;font-size:clamp(9px,1.15cqw,14px);font-weight:800;text-transform:uppercase}.ht-garage-ui .ht-nav button[aria-pressed="true"]{color:var(--gold);border-bottom-color:var(--gold);background:linear-gradient(0deg,#ae6b2740,transparent)}.ht-garage-ui .ht-start{min-width:22%;margin:3px 0 3px 12px;border:1px solid #ffd48c;border-radius:7px;background:linear-gradient(120deg,#f7bb5d,#d89131);color:#15100a;font-size:clamp(12px,1.9cqw,24px);font-weight:950;display:flex;align-items:center;justify-content:center;gap:8px;text-transform:uppercase;box-shadow:inset 0 1px #fff8}
.ht-garage-ui .ht-message{position:absolute;bottom:30%;left:50%;transform:translateX(-50%);padding:8px 14px;border:1px solid #f0ad4755;background:#080909df;border-radius:6px;max-width:55%;text-align:center;font-size:12px}.ht-garage-ui [hidden]{display:none!important}
@container (max-height:460px){.ht-garage-ui .ht-top{min-height:37px}.ht-garage-ui .ht-icon-btn{min-height:35px;width:38px}.ht-garage-ui .ht-profile{width:auto}.ht-garage-ui .ht-info{top:16%}.ht-garage-ui .ht-name{font-size:clamp(21px,3.8cqw,39px);margin:6px 0}.ht-garage-ui .ht-stats{gap:5px;margin:9px 0}.ht-garage-ui .ht-stat-track{height:5px}.ht-garage-ui .ht-side{gap:5px;top:20%}.ht-garage-ui .ht-side .ht-action{min-height:38px;padding:0 8px}.ht-garage-ui .ht-action{min-height:36px}.ht-garage-ui .ht-selector{bottom:17%}.ht-garage-ui .ht-car{min-height:44px;max-height:52px}.ht-garage-ui .ht-arrow{min-height:44px;width:44px}.ht-garage-ui .ht-bottom{height:15%;min-height:48px}.ht-garage-ui .ht-bottom svg{width:18px;height:18px}.ht-garage-ui .ht-nav button{gap:2px}.ht-garage-ui .ht-count{bottom:20%}}
@container (max-width:650px){.ht-garage-ui .ht-heading{display:none}.ht-garage-ui .ht-side{width:17%;right:2%}.ht-garage-ui .ht-side .ht-action{font-size:10px;gap:4px;padding:0 5px}.ht-garage-ui .ht-side svg{width:16px;height:16px}.ht-garage-ui .ht-info{left:2%;width:29%}.ht-garage-ui .ht-stat{gap:4px;grid-template-columns:51px 1fr 24px}.ht-garage-ui .ht-selector{left:31%;right:20%;gap:4px}.ht-garage-ui .ht-cards{gap:4px}.ht-garage-ui .ht-arrow{width:35px;min-height:40px}.ht-garage-ui .ht-start{margin-left:4px}.ht-garage-ui .ht-count{left:auto;right:3%}.ht-garage-ui .ht-profile span{display:none}}
`;
/** Mount on a positioned garage container. All game-specific actions are supplied by the host. */
export function mountGarageUI(container, options = {}) {
 if (!container?.appendChild) throw new TypeError('A DOM container is required');
 const previousPosition=container.style.position;
 const changedPosition=getComputedStyle(container).position==='static';
 if(changedPosition)container.style.position='relative';
 const root=document.createElement('div');root.className='ht-garage-ui';
 const style=document.createElement('style');style.textContent=CSS;root.append(style);
 const ui=document.createElement('div');
 const action=(id,label,extra='')=>'<button type="button" class="ht-action '+extra+'" data-action="'+id+'">'+icon(id)+'<span>'+label+'</span></button>';
 const util=(id,label)=>'<button type="button" class="ht-icon-btn" data-action="'+id+'" aria-label="'+label+'" title="'+label+'">'+icon(id)+'</button>';
 const nav=[['garage','Garage'],['explore','Explore'],['missions','Missions'],['multiplayer','Multiplayer'],['continue','Continue']];
 ui.innerHTML='<div class="ht-shade"></div><header class="ht-top"><div class="ht-brand">'+icon('explore')+' HIGHLAND <b>TRAILS</b><small>OFFROAD EXPEDITIONS</small></div><div class="ht-heading">'+icon('garage')+' GARAGE</div><div class="ht-utilities">'+util('bell','Notifications')+util('multiplayer','Friends')+util('settings','Settings')+'<button type="button" class="ht-icon-btn ht-profile" data-action="profile" aria-label="Profile">'+icon('profile')+'<span></span></button></div></header><section class="ht-info"><div class="ht-eyebrow"></div><h1 class="ht-name"></h1><div class="ht-description"></div><div class="ht-stats"></div>'+action('customize','CUSTOMIZE','ht-customize')+'</section><aside class="ht-side">'+action('paint','Paint')+action('upgrades','Upgrades')+action('parts','Parts')+action('interior','Interior')+'</aside><div class="ht-selector"><button type="button" class="ht-arrow" data-action="previous" aria-label="Previous vehicle">'+icon('left')+'</button><div class="ht-cards"></div><button type="button" class="ht-arrow" data-action="next" aria-label="Next vehicle">'+icon('right')+'</button></div><div class="ht-count" aria-live="polite"></div><div class="ht-message" role="status" hidden></div><footer class="ht-bottom"><nav class="ht-nav" aria-label="Game modes">'+nav.map(([id,label])=>'<button type="button" data-action="'+id+'" aria-pressed="false">'+icon(id)+'<span>'+label+'</span></button>').join('')+'</nav><button type="button" class="ht-start" data-action="start">'+icon('play')+' START DRIVE '+icon('right')+'</button></footer>';
 root.append(ui);container.append(root);
 const find=s=>root.querySelector(s);
 let vehicles=[],index=0,active='garage',custom=null,disposed=false,busy=false,resume=!!options.canContinue;
 let noticeTimer;
 const notify=(message)=>{clearTimeout(noticeTimer);const el=find('.ht-message');el.textContent=message||'';el.hidden=!message;if(message)noticeTimer=setTimeout(()=>{el.hidden=true;},3500);};
 const current=()=>vehicles[index]||null;
 const pad=n=>String(n).padStart(2,'0');
 function render(){
  const v=current();
  find('.ht-eyebrow').textContent='YOUR GARAGE / '+pad(v?index+1:0);
  find('.ht-name').textContent=v?.name||'No vehicle';
  find('.ht-description').textContent=v?.description||'Select a vehicle to begin';
  find('.ht-profile span').textContent=options.profileName||'Profile';
  find('.ht-count').textContent=pad(v?index+1:0)+' / '+pad(vehicles.length);
  const stats=find('.ht-stats');stats.replaceChildren();
  for(const [key,label] of [['traction','Traction'],['power','Power'],['suspension','Suspension'],['crawling','Crawling']]){
   const n=v?.stats?.[key];if(typeof n!=='number'||!Number.isFinite(n))continue;
   const value=Math.min(100,Math.max(0,n)),row=document.createElement('div');row.className='ht-stat';
   const text=document.createElement('span');text.textContent=label;
   const track=document.createElement('div');track.className='ht-stat-track';track.setAttribute('role','meter');track.setAttribute('aria-label',label);track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-valuenow',String(value));
   const fill=document.createElement('div');fill.className='ht-stat-fill';fill.style.width=value+'%';track.append(fill);
   const number=document.createElement('span');number.className='ht-stat-value';number.textContent=Math.round(value)+'%';row.append(text,track,number);stats.append(row);
  }
  const cards=find('.ht-cards');cards.replaceChildren();
  const count=Math.min(3,vehicles.length),start=Math.min(Math.max(index-1,0),Math.max(vehicles.length-count,0));
  for(let i=start;i<start+count;i++){
   const car=vehicles[i],btn=document.createElement('button');btn.type='button';btn.className='ht-car';btn.dataset.index=String(i);btn.setAttribute('aria-pressed',String(i===index));btn.setAttribute('aria-label','Select '+car.name);
   if(car.thumbnail){const img=document.createElement('img');img.src=car.thumbnail;img.alt='';btn.append(img);btn.classList.add('has-image');img.addEventListener('error',()=>{img.remove();btn.classList.remove('has-image');},{once:true});}
   const name=document.createElement('span');name.textContent=car.name;btn.append(name);cards.append(btn);
  }
  for(const btn of root.querySelectorAll('[data-action]')){
   const id=btn.dataset.action;
   if(nav.some(([n])=>n===id)&&btn.closest('.ht-nav'))btn.setAttribute('aria-pressed',String(id===active));
   if(['paint','upgrades','parts','interior','customize'].includes(id))btn.setAttribute('aria-pressed',String(id===custom));
   if(['previous','next'].includes(id))btn.disabled=busy||vehicles.length<2;
   else if(id==='start'||['paint','upgrades','parts','interior','customize'].includes(id))btn.disabled=busy||!v;
   else if(id==='continue')btn.disabled=!resume||busy;
   else btn.disabled=busy;
  }
  for(const b of cards.querySelectorAll('button'))b.disabled=busy;
 }
 async function invoke(id,extra={}){
  const fn=options.onAction;
  if(typeof fn!=='function'){notify('This action is not connected to the game yet.');return false;}
  try{return (await fn(id,{vehicle:current(),index,...extra}))!==false;}catch(e){notify(e?.message||'Action failed');return false;}
 }
 async function select(next,emit=true){
  if(disposed||busy||!vehicles.length)return false;
  next=((next%vehicles.length)+vehicles.length)%vehicles.length;
  if(next===index)return true;
  const old=index;index=next;busy=true;render();
  let ok=true;
  try{if(emit&&options.onSelect)ok=(await options.onSelect(current(),index))!==false;}
  catch(e){ok=false;notify(e?.message||'Unable to load vehicle');}
  if(disposed)return false;
  if(!ok)index=old;
  busy=false;render();return ok;
 }
 async function click(event){
  const btn=event.target.closest('button');if(!btn||!root.contains(btn)||btn.disabled||busy)return;
  if(btn.dataset.index!==undefined){await select(Number(btn.dataset.index));return;}
  const id=btn.dataset.action;
  if(id==='previous'||id==='next'){await select(index+(id==='previous'?-1:1));return;}
  if(!id)return;
  busy=true;render();const accepted=await invoke(id);if(disposed)return;
  if(accepted&&btn.closest('.ht-nav')&&id!=='continue')active=id;
  if(accepted&&['paint','upgrades','parts','interior','customize'].includes(id))custom=custom===id?null:id;
  busy=false;render();
 }
 root.addEventListener('click',click);
 function setVehicles(list,selected=0){if(disposed)return;if(!Array.isArray(list))throw new TypeError('Expected vehicle array');vehicles=list.filter(v=>v&&typeof v.name==='string');index=Math.max(0,Math.min(vehicles.length-1,Math.trunc(Number(selected)||0)));render();}
 setVehicles(options.vehicles||[],options.selectedIndex||0);
 return {root,setVehicles,selectVehicle:select,setActiveMode(mode){active=mode;render();},setCanContinue(value){resume=!!value;render();},notify,dispose(){if(disposed)return;disposed=true;clearTimeout(noticeTimer);root.removeEventListener('click',click);root.remove();if(changedPosition)container.style.position=previousPosition;}};
}

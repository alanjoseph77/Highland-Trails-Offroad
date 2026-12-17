window.addEventListener('load', () => {
  // Traffic has been removed, so its rescue action must not remain in Settings.
  [...document.querySelectorAll('#settings button')]
    .find(button => button.textContent.trim() === 'Attach rescue tow')
    ?.remove();

  // Keep the showroom readable at every screen size. The original layout showed
  // the workshop permanently and stretched the vehicle controls across the car.
  const garageStyle = document.createElement('style');
  garageStyle.textContent = '#garage{padding:18px!important;background:linear-gradient(90deg,rgba(7,17,19,.94),rgba(7,17,19,.12) 54%,rgba(7,17,19,.68)),linear-gradient(0deg,rgba(7,17,19,.92),transparent 46%)!important}#garage>div:first-child{position:absolute;top:18px;left:18px;max-width:300px;padding:10px 12px;border:1px solid #f0be7266;border-radius:12px;background:#0a1517cf;box-shadow:0 8px 24px #0008}#garage h1{font-size:clamp(21px,3vw,32px)!important;line-height:1.05}#garage .spec{color:#dbe5dc!important;font-size:12px!important;line-height:1.35!important}#garage .choices{position:absolute!important;left:50%!important;right:auto!important;bottom:18px!important;transform:translateX(-50%)!important;width:max-content!important;max-width:calc(100vw - 32px)!important;display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;gap:10px!important;padding:9px!important;border:1px solid #ffffff42!important;border-radius:14px!important;background:#0a1517ec!important;box-shadow:0 10px 28px #0009!important}#garage .cars{display:flex!important;align-items:center!important;gap:8px!important;flex:none!important}#garage .choices button{min-height:44px!important;padding:8px 14px!important;font-size:12px!important;font-weight:800;letter-spacing:.4px;white-space:nowrap!important}#garage .cars button{background:#223733!important;border-color:#a9c3b588!important}#garage .cars button.selected{background:#755b35!important;border-color:#f0be72!important;color:#fff8e8!important}#garage .start{background:#e0ad61!important;color:#142019!important;box-shadow:inset 0 1px #fff8d0aa!important}#customPanel{top:18px!important;right:18px!important;bottom:88px!important;width:min(310px,calc(100vw - 36px))!important;max-width:none!important;padding:14px!important;border-radius:14px!important;background:#0b1719f5!important;box-shadow:0 10px 30px #000a!important;transform:translateX(calc(100% + 28px));transition:transform .22s ease;z-index:12}#customPanel.garage-panel-open{transform:translateX(0)}#garageCustomize{display:inline-flex!important;align-items:center;justify-content:center;position:absolute;top:18px;right:18px;z-index:13;min-height:42px;padding:8px 12px;border:1px solid #f0be7288;border-radius:10px;background:#0b1719e8;color:#fff4dc;font-weight:800;letter-spacing:.7px}@media(pointer:coarse),(max-width:950px){#garage{padding:max(14px,env(safe-area-inset-top)) 12px max(68px,calc(env(safe-area-inset-bottom) + 56px))!important}#garage>div:first-child{top:max(12px,env(safe-area-inset-top))!important;left:max(12px,env(safe-area-inset-left))!important;max-width:min(280px,calc(100vw - 148px))!important;padding:7px 10px!important;border-radius:10px!important}#garage h1{font-size:clamp(18px,3.2vw,26px)!important}#garage .spec{font-size:11px!important}#garageCustomize{top:max(12px,env(safe-area-inset-top))!important;right:max(12px,env(safe-area-inset-right))!important;min-height:38px!important;padding:6px 12px!important;font-size:12px!important;touch-action:manipulation!important}#customPanel{top:max(56px,calc(env(safe-area-inset-top) + 46px))!important;right:max(12px,env(safe-area-inset-right))!important;bottom:max(64px,calc(env(safe-area-inset-bottom) + 54px))!important;width:min(300px,48vw)!important}#garage .choices{left:max(12px,env(safe-area-inset-left))!important;right:max(12px,env(safe-area-inset-right))!important;bottom:max(8px,env(safe-area-inset-bottom))!important;transform:none!important;width:auto!important;max-width:none!important;flex-wrap:wrap!important;justify-content:center!important;gap:6px!important;padding:6px 8px!important;border-radius:12px!important;overflow:visible!important;pointer-events:auto!important;touch-action:manipulation!important}#garage .cars{gap:5px!important}#garage .choices button{min-height:38px!important;padding:6px 11px!important;font-size:11.5px!important;flex:0 0 auto!important;pointer-events:auto!important;touch-action:manipulation!important}#garage .choices [data-vehicle-step]{min-width:40px!important;min-height:38px!important;padding:4px 8px!important;font-size:16px!important}#garage #vehiclePosition{min-width:2.5em!important;font-size:12px!important;font-weight:800}}@media(orientation:landscape) and (max-width:740px){#garage .choices{gap:5px!important;padding:5px 7px!important}#garage .choices button{min-height:35px!important;padding:5px 9px!important;font-size:11px!important}#garage .choices [data-vehicle-step]{min-width:36px!important;min-height:35px!important;font-size:15px!important}}@media(orientation:portrait){#garage>div:first-child{max-width:calc(100vw - 144px)!important}#garage h1{font-size:clamp(18px,4.8vw,24px)!important}#garage .choices{flex-wrap:wrap!important;overflow-x:visible!important;gap:6px!important;padding:7px!important}#garage .cars{order:1}#garage #garageStart{order:2;margin-left:auto}#garage .choices button:not(.start):not([data-vehicle-step]){order:3;flex:1 1 auto}#garage #missionsOpen,#garage #forestOpen{order:4;flex:1 1 auto}#customPanel{top:max(58px,calc(env(safe-area-inset-top) + 48px))!important;right:12px!important;bottom:max(114px,calc(env(safe-area-inset-bottom) + 104px))!important;width:calc(100vw - 24px)!important}}';
  document.head.appendChild(garageStyle);

  const garage = document.getElementById('garage');
  const customPanel = document.getElementById('customPanel');
  if (garage && customPanel && !document.getElementById('garageCustomize')) {
    const customize = document.createElement('button');
    customize.id = 'garageCustomize';
    customize.type = 'button';
    customize.textContent = 'CUSTOMIZE';
    customize.onclick = () => {
      const open = customPanel.classList.toggle('garage-panel-open');
      customize.textContent = open ? 'CLOSE' : 'CUSTOMIZE';
    };
    garage.appendChild(customize);
  }

  // Touch targets: on phones the HUD buttons were ~30 px tall and the P/R/D gears 25 px, too small for thumbs
  // (guideline ~44 px). Added before the early returns below (HighlandTrails may not exist yet at 'load'); !important beats the compact layout.
  const touchStyle = document.createElement('style');
  touchStyle.textContent = '@media (pointer:coarse){' +
    '#hud .toolbar button{min-height:42px!important;min-width:56px!important;padding:6px 13px!important;font-size:13px!important;border-radius:10px!important}' +
    '#hud .center button{min-height:44px!important;min-width:84px!important;padding:6px 15px!important;font-size:13px!important}' +
    '#hud .shift-labels{gap:8px!important}#hud .shift-labels button{width:38px!important;height:34px!important;font-size:14px!important;font-weight:800!important}' +
    '#hud .shift-track{width:22px!important}#hud .shift-knob{height:28px!important}#hud .shift-knob[data-mode="R"]{top:calc(50% - 14px)!important}#hud .shift-knob[data-mode="D"]{top:calc(100% - 31px)!important}' +
    '#htMainBar button{min-height:40px!important;min-width:64px!important;font-size:12px!important;padding:6px 11px!important}' +
    '#htExitMission{min-height:40px!important;min-width:58px!important;font-size:13px!important;padding:6px 12px!important}' +
    '#settings button,#settings select{min-height:40px!important;font-size:13px!important}#settings input[type=checkbox]{width:22px;height:22px}' +
    '#missionCompleteModal button{min-height:46px!important;font-size:14px!important}' +
    '#recoverOverlay{min-height:48px!important;font-size:15px!important}' +
    '}';
  document.head.appendChild(touchStyle);

  // Clean landscape HUD: preserve all original input targets and engine handlers.
  // Loaded after the runtime skins, with an explicit scope to beat their legacy overrides.
  document.body.classList.add('ht-clean-drive');
  const cleanDriveStyle = document.createElement('style');
  cleanDriveStyle.id = 'ht-clean-drive-style';
  cleanDriveStyle.textContent = `
@media (orientation:landscape){
  body.ht-clean-drive #hud#hud.ht-player-ui{
    --clean-white:rgba(255,255,255,.85);
    --clean-fill:rgba(9,15,17,.17);
    --clean-wheel:clamp(104px,min(19vw,32vh),176px);
  }
  body.ht-clean-drive #hud#hud.ht-player-ui .bottom{
    left:max(14px,env(safe-area-inset-left))!important;
    right:max(14px,env(safe-area-inset-right))!important;
    bottom:max(12px,env(safe-area-inset-bottom))!important;
  }
  body.ht-clean-drive #hud#hud.ht-player-ui .steer{
    position:relative!important;isolation:isolate;gap:0!important;
    width:var(--clean-wheel)!important;height:var(--clean-wheel)!important;
    border-radius:50%;background:var(--clean-fill);align-items:stretch!important;
  }
  body.ht-clean-drive #hud#hud.ht-player-ui .steer::before{
    content:"";position:absolute;inset:3px;border:clamp(5px,1.2vh,10px) solid #ffffff80;
    border-radius:50%;pointer-events:none;box-shadow:0 1px 3px #0006;
  }
  body.ht-clean-drive #hud#hud.ht-player-ui .steer::after{
    content:"";position:absolute;width:25%;height:25%;left:50%;top:50%;
    transform:translate(-50%,-50%);border:2px solid var(--clean-white);
    border-radius:50%;background:#10171928;pointer-events:none;
  }
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .steer button[data-key]:not(#_x):not(#_y):not(#_z){
    width:50%!important;height:100%!important;min-width:44px!important;
    border:0!important;border-radius:0!important;background:none!important;
    box-shadow:none!important;filter:none!important;transform:none!important;
    padding:0!important;display:flex!important;align-items:center!important;justify-content:center!important;
  }
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .steer button[data-key="a"]{border-radius:100px 0 0 100px!important;padding-right:15%!important}
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .steer button[data-key="d"]{border-radius:0 100px 100px 0!important;padding-left:15%!important}
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .steer button[data-key] svg.chev,
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .steer button[data-key] svg{
    width:23px!important;height:23px!important;fill:#fff!important;stroke:#fff!important;
    filter:drop-shadow(0 1px 2px #0009)!important;
  }
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .steer button[data-key].active:not(#_x):not(#_y):not(#_z),
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .steer button[data-key]:active:not(#_x):not(#_y):not(#_z){
    background:#ffffff38!important;box-shadow:none!important;transform:none!important;
  }
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .pedals{gap:clamp(9px,2vw,22px)!important}
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .pedal.brake:not(#_x):not(#_y):not(#_z),
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .pedal.gas:not(#_x):not(#_y):not(#_z){
    border:2px solid var(--clean-white)!important;border-radius:12px!important;
    background:var(--clean-fill)!important;box-shadow:0 1px 3px #0005!important;
    filter:none!important;transform:none!important;overflow:hidden!important;padding:0!important;
  }
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .pedal.brake{
    width:clamp(64px,min(12vw,20vh),125px)!important;height:clamp(52px,15vh,88px)!important;
  }
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .pedal.gas{
    width:clamp(49px,min(8vw,17vh),85px)!important;height:clamp(89px,29vh,162px)!important;
    border-radius:15px 13px 9px 9px!important;
  }
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .pedal svg{opacity:0!important}
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .pedal span{
    position:absolute;bottom:7px;left:0;right:0;text-align:center;color:#fff!important;
    font:700 9px/1 system-ui!important;letter-spacing:.5px!important;padding:0!important;
  }
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .pedal.active:not(#_x):not(#_y):not(#_z),
  body.ht-clean-drive #hud#hud.ht-game.ht-player-ui .pedal:active:not(#_x):not(#_y):not(#_z){
    background:#ffffff42!important;border-color:#fff!important;
  }
  body.ht-clean-drive.v99 #v99Trip,body.ht-clean-drive.v99 #v99Dash,body.ht-clean-drive.v99 #v99Drive{
    background:transparent!important;border:0!important;box-shadow:none!important;
    -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
    text-shadow:0 1px 3px #000,0 0 4px #000;
  }
  body.ht-clean-drive.v99 #v99Trip .c i,body.ht-clean-drive.v99 #v99Dash .psi .lb,
  body.ht-clean-drive.v99 #v99Drive .lab{color:#fff!important}
  body.ht-clean-drive.v99 #v99Dash{padding:0!important}
  body.ht-clean-drive.v99 #v99Dash canvas{width:clamp(142px,19vw,222px)!important;height:auto!important}
  body.ht-clean-drive.v99 #v99Drive #speedoDial:not(#_a):not(#_b):not(#_c){width:clamp(78px,10vw,116px)!important;height:auto!important}
  body.ht-clean-drive.v99 #v99Drive #shifter:not(#_a):not(#_b):not(#_c),
  body.ht-clean-drive.v99 #v99Drive #shifter .shift-labels:not(#_a):not(#_b):not(#_c){
    background:none!important;border:0!important;box-shadow:none!important;padding:0!important;gap:2px!important;
  }
  body.ht-clean-drive.v99 #v99Drive #shifter .shift-labels button:not(#_a):not(#_b):not(#_c){
    width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;
    border:1px solid #ffffff80!important;background:#10171929!important;color:#fff!important;
    box-shadow:none!important;border-radius:50%!important;
  }
  body.ht-clean-drive.v99 #v99Drive #shifter .shift-labels button.active:not(#_a):not(#_b):not(#_c){
    background:#ffffffbd!important;border-color:#fff!important;color:#142019!important;
  }
  body.ht-clean-drive.v99 #hud#hud.ht-game.ht-player-ui .toolbar:not(#_a):not(#_b):not(#_c),
  body.ht-clean-drive.v99 #v99Dock #htQuick#htQuick:not(#_a):not(#_b):not(#_c){
    background:none!important;border:0!important;box-shadow:none!important;
    -webkit-backdrop-filter:none!important;backdrop-filter:none!important;padding:0!important;
  }
  body.ht-clean-drive.v99 #hud#hud.ht-game.ht-player-ui .toolbar button:not(#_a):not(#_b):not(#_c){
    width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;
    background:transparent!important;border:0!important;box-shadow:none!important;
    filter:drop-shadow(0 1px 2px #000a);
  }
  body.ht-clean-drive.v99 #hud#hud.ht-game.ht-player-ui .toolbar button:not(#_a):not(#_b):not(#_c)::before{
    background:#fff!important;width:23px!important;height:23px!important;
  }
  body.ht-clean-drive.v99 #v99Dock #htQuick#htQuick .ht-q:not(#_a):not(#_b):not(#_c),
  body.ht-clean-drive.v99 #v99Drive #htQuick#htQuick .ht-q:not(#_a):not(#_b):not(#_c){
    background:#10171920!important;border:1px solid transparent!important;
    box-shadow:none!important;color:#fff!important;min-width:44px!important;height:44px!important;
    text-shadow:0 1px 3px #000;filter:drop-shadow(0 1px 2px #0008);
  }
  body.ht-clean-drive.v99 #v99Dock #htQuick#htQuick .ht-q[data-on="true"]:not(#_a):not(#_b):not(#_c),
  body.ht-clean-drive.v99 #v99Drive #htQuick#htQuick .ht-q[data-on="true"]:not(#_a):not(#_b):not(#_c){
    background:#f0be7233!important;border-color:#ffe1a0!important;color:#ffe1a0!important;
  }
  body.ht-clean-drive.v99 #v99Dock #htQuick#htQuick .ht-q[hidden],
  body.ht-clean-drive.v99 #v99Drive #htQuick#htQuick .ht-q[hidden],
  body.ht-clean-drive.v99 #v99Dock #htQuick#htQuick[hidden],
  body.ht-clean-drive.v99 #v99Drive #htQuick#htQuick[hidden] {display:none!important}
  body.ht-clean-drive.v99 #v99Dock #htQuick .ht-q svg,body.ht-clean-drive.v99 #v99Drive #htQuick .ht-q svg{
    color:currentColor!important;width:20px!important;height:20px!important;
  }
  body.ht-clean-drive.v99 #v99Dock #htQuick .ht-q small,body.ht-clean-drive.v99 #v99Drive #htQuick .ht-q small{color:currentColor!important}
  body.ht-clean-drive.v99 #hud#hud.ht-player-ui .top>.panel:not(#_a):not(#_b):not(#_c){
    border:1px solid #ffffff50!important;border-radius:50%!important;overflow:hidden;
    box-shadow:none!important;background:#10171929!important;
    width:clamp(70px,20vh,114px)!important;height:clamp(70px,20vh,114px)!important;
  }
  body.ht-clean-drive.v99 #hud#hud.ht-player-ui .top>.panel #map:not(#_a):not(#_b):not(#_c){
    width:100%!important;height:100%!important;border-radius:50%!important;opacity:.88;
  }
  /* On very short phones keep the transmission accessible without a tall stack. */
  @media(max-height:330px){
    body.ht-clean-drive.v99 #v99Drive #shifter .shift-labels button:not(#_a):not(#_b):not(#_c){height:34px!important;min-height:34px!important}
    body.ht-clean-drive.v99 #v99Dash canvas{width:132px!important}
  }
  @media(max-width:700px){
    body.ht-clean-drive.v99 #v99Dock #htQuick#htQuick{gap:0!important}
    body.ht-clean-drive.v99 #v99Dock #htQuick#htQuick .ht-q:not(#_a):not(#_b):not(#_c){width:44px!important;flex-basis:44px!important}
  }
}
`;
  document.head.appendChild(cleanDriveStyle);


  const isMobileTouch = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && Math.min(window.innerWidth, window.innerHeight) <= 900);
  if (!isMobileTouch) return;

  function initMobileGameTuning() {
    const game = window.HighlandTrails;
    if (!game) {
      setTimeout(initMobileGameTuning, 80);
      return;
    }

  const overlay = document.createElement('div');
  overlay.id = 'mobileBusy';
  overlay.hidden = true;
  overlay.setAttribute('role', 'status');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(10,18,16,.82);padding:24px;text-align:center;color:#f5f0e6;font:600 15px system-ui,Arial';
  overlay.innerHTML = '<div style="max-width:300px"><strong id="mobileBusyText" style="display:block;letter-spacing:1px;margin-bottom:10px">Preparing trail…</strong><div style="width:210px;height:6px;margin:0 auto;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden"><div style="width:55%;height:100%;background:#d9ad70;border-radius:99px;animation:ht-bar 1.1s ease-in-out infinite alternate"></div></div><small style="display:block;margin-top:8px;color:#c7d0c8">Please wait</small></div>';
  const style = document.createElement('style');
  style.textContent = '@keyframes ht-bar{from{transform:translateX(-25%)}to{transform:translateX(85%)}}#mobileBusy[hidden]{display:none!important}@media (pointer:coarse),(max-width:950px){#hud .top{top:max(10px,env(safe-area-inset-top))!important;left:max(14px,env(safe-area-inset-left))!important;right:max(14px,env(safe-area-inset-right))!important}#hud #map{width:clamp(68px,19vh,84px)!important;height:clamp(68px,19vh,84px)!important}#hud .mission{top:calc(clamp(68px,19vh,84px) + max(18px,env(safe-area-inset-top) + 8px))!important;left:max(14px,env(safe-area-inset-left))!important;max-width:176px!important;padding:4px 7px!important}#settings{top:max(54px,calc(env(safe-area-inset-top) + 42px))!important}}';
  document.head.appendChild(style);
  document.body.appendChild(overlay);
  const busyText = overlay.querySelector('#mobileBusyText');

  function runAfterPaint(label, task) {
    busyText.textContent = label;
    overlay.hidden = false;
    const guard = setTimeout(() => { overlay.hidden = true; }, 4000);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      try {
        task();
      } finally {
        clearTimeout(guard);
        requestAnimationFrame(() => { overlay.hidden = true; });
      }
    }));
  }

  // Alternate vehicle creation is the slowest garage action. Painting this card
  // before the work begins makes every tap feel immediate on lower-end phones.
  document.addEventListener('click', event => {
    const vehicleArrow = event.target.closest?.('[data-vehicle-step]');
    if (vehicleArrow) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!overlay.hidden || !vehicleArrow.onclick) return;
      const action = vehicleArrow.onclick;
      runAfterPaint('Loading vehicle…', () => action.call(vehicleArrow, event));
      return;
    }

    const start = event.target.closest?.('#garageStart');
    if (start) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!overlay.hidden || !start.onclick) return;
      const action = start.onclick;
      runAfterPaint('Preparing your drive…', () => action.call(start, event));
    }
  }, true);

  const renderer = game.renderer;
  const quality = document.getElementById('quality');
  const detail = .72;

  function setMobileQuality() {
    const setting = quality?.value || 'medium';
    const ratio = setting === 'high' ? 1.45 : setting === 'medium' ? 1.12 : 0.90;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.shadowMap.enabled = false;
    game.scene.fog.density = setting === 'low' ? .0022 : .0028;
    renderer.toneMappingExposure = 1.12;
    game.scene.traverse(object => {
      if (!object.isInstancedMesh || object.userData.htKeepAll || game.vehicle?.getObjectById?.(object.id)) return;
      if (object.userData.htMobileBaseCount === undefined) object.userData.htMobileBaseCount = object.count;
      const qualityDetail = setting === 'low' ? .55 : setting === 'medium' ? .76 : .98;
      object.count = Math.max(1, Math.floor(object.userData.htMobileBaseCount * qualityDetail * detail));
    });
  }

  if (quality) quality.onchange = setMobileQuality;
  setMobileQuality();
  }
  initMobileGameTuning();

});

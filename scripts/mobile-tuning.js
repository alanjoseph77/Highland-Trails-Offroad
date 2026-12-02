window.addEventListener('load', () => {
  // Traffic has been removed, so its rescue action must not remain in Settings.
  [...document.querySelectorAll('#settings button')]
    .find(button => button.textContent.trim() === 'Attach rescue tow')
    ?.remove();

  // Keep the showroom readable at every screen size. The original layout showed
  // the workshop permanently and stretched the vehicle controls across the car.
  const garageStyle = document.createElement('style');
  garageStyle.textContent = '#garage{padding:18px!important;background:linear-gradient(90deg,rgba(7,17,19,.94),rgba(7,17,19,.12) 54%,rgba(7,17,19,.68)),linear-gradient(0deg,rgba(7,17,19,.92),transparent 46%)!important}#garage>div:first-child{position:absolute;top:18px;left:18px;max-width:300px;padding:10px 12px;border:1px solid #f0be7266;border-radius:12px;background:#0a1517cf;box-shadow:0 8px 24px #0008}#garage h1{font-size:clamp(21px,3vw,32px)!important;line-height:1.05}#garage .spec{color:#dbe5dc!important;font-size:12px!important;line-height:1.35!important}#garage#garage .choices{position:absolute!important;left:50%!important;right:auto!important;bottom:18px!important;transform:translateX(-50%)!important;width:min(640px,calc(100vw - 32px))!important;display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;padding:9px!important;border:1px solid #ffffff42!important;border-radius:14px!important;background:#0a1517ec!important;box-shadow:0 10px 28px #0009!important}#garage .cars{display:flex!important;gap:8px!important;flex:none!important}#garage .choices button{min-height:44px!important;padding:8px 14px!important;font-size:12px!important;font-weight:800;letter-spacing:.4px;white-space:nowrap!important}#garage .cars button{background:#223733!important;border-color:#a9c3b588!important}#garage .cars button.selected{background:#755b35!important;border-color:#f0be72!important;color:#fff8e8!important}#garage .start{background:#e0ad61!important;color:#142019!important;box-shadow:inset 0 1px #fff8d0aa!important}#customPanel{top:18px!important;right:18px!important;bottom:88px!important;width:min(310px,calc(100vw - 36px))!important;max-width:none!important;padding:14px!important;border-radius:14px!important;background:#0b1719f5!important;box-shadow:0 10px 30px #000a!important;transform:translateX(calc(100% + 28px));transition:transform .22s ease;z-index:12}#customPanel.garage-panel-open{transform:translateX(0)}#garageCustomize{display:inline-flex!important;align-items:center;justify-content:center;position:absolute;top:18px;right:18px;z-index:13;min-height:42px;padding:8px 12px;border:1px solid #f0be7288;border-radius:10px;background:#0b1719e8;color:#fff4dc;font-weight:800;letter-spacing:.7px}@media(orientation:portrait){#garage#garage .choices{width:calc(100vw - 24px)!important;bottom:10px!important}#garage .choices button{min-height:40px!important;padding:7px 10px!important}#customPanel{top:64px!important;right:12px!important;bottom:76px!important;width:calc(100vw - 24px)!important}}';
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

  const isMobileTouch = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && Math.min(window.innerWidth, window.innerHeight) <= 900);
  if (!isMobileTouch) return;

  const game = window.HighlandTrails;
  if (!game) return;

  const overlay = document.createElement('div');
  overlay.id = 'mobileBusy';
  overlay.hidden = true;
  overlay.setAttribute('role', 'status');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(10,18,16,.82);padding:24px;text-align:center;color:#f5f0e6;font:600 15px system-ui,Arial';
  overlay.innerHTML = '<div style="max-width:300px"><strong id="mobileBusyText" style="display:block;letter-spacing:1px;margin-bottom:10px">Preparing trail…</strong><div style="width:210px;height:6px;margin:0 auto;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden"><div style="width:55%;height:100%;background:#d9ad70;border-radius:99px;animation:ht-bar 1.1s ease-in-out infinite alternate"></div></div><small style="display:block;margin-top:8px;color:#c7d0c8">Please wait</small></div>';
  const style = document.createElement('style');
  style.textContent = '@keyframes ht-bar{from{transform:translateX(-25%)}to{transform:translateX(85%)}}#mobileBusy[hidden]{display:none!important}#garageCustomize{display:none}@media (pointer:coarse),(max-width:950px){#hud .top{top:max(10px,env(safe-area-inset-top))!important;left:max(14px,env(safe-area-inset-left))!important;right:max(14px,env(safe-area-inset-right))!important}#hud #map{width:clamp(68px,19vh,84px)!important;height:clamp(68px,19vh,84px)!important}#hud .mission{top:calc(clamp(68px,19vh,84px) + max(18px,env(safe-area-inset-top) + 8px))!important;left:max(14px,env(safe-area-inset-left))!important;max-width:176px!important;padding:4px 7px!important}#settings{top:max(54px,calc(env(safe-area-inset-top) + 42px))!important}#customPanel{top:max(34px,calc(env(safe-area-inset-top) + 8px))!important}#garage{padding:max(34px,calc(env(safe-area-inset-top) + 8px)) 12px max(88px,calc(env(safe-area-inset-bottom) + 72px))!important;background:linear-gradient(90deg,rgba(7,17,19,.93),rgba(7,17,19,.18) 55%,rgba(7,17,19,.6)),linear-gradient(0deg,rgba(7,17,19,.92),transparent 48%)!important}#garage>div:first-child{position:absolute;top:max(28px,calc(env(safe-area-inset-top) + 6px));left:12px;max-width:46vw;padding:7px 10px;border:1px solid #f0be7266;border-radius:10px;background:#0a1517c9;box-shadow:0 8px 24px #0007}#garage h1{font-size:clamp(18px,3.2vw,26px)!important;line-height:1.05}#garage .spec{max-width:240px;color:#dbe5dc!important;font-size:11px!important;line-height:1.35!important}#garage .choices{position:absolute;left:12px;right:12px;bottom:max(8px,env(safe-area-inset-bottom));display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;padding:6px 8px!important;border:1px solid #ffffff3d!important;border-radius:12px!important;background:#0a1517e8!important;box-shadow:0 8px 26px #0008!important}#garage .cars{display:flex!important;gap:6px!important;flex:none!important}#garage .choices button{min-height:38px!important;padding:6px 12px!important;font-size:12px!important;font-weight:800;letter-spacing:.4px;white-space:nowrap!important}#garage .cars button{background:#223733!important;border-color:#a9c3b588!important}#garage .cars button.selected{background:#755b35!important;border-color:#f0be72!important;color:#fff8e8!important}#garage .start{background:#e0ad61!important;color:#142019!important;box-shadow:inset 0 1px #fff8d0aa!important}#customPanel{top:max(28px,calc(env(safe-area-inset-top) + 6px))!important;right:12px!important;bottom:max(64px,calc(env(safe-area-inset-bottom) + 56px))!important;width:min(310px,48vw)!important;max-width:none!important;padding:14px!important;border-radius:14px!important;background:#0b1719f5!important;box-shadow:0 10px 30px #000a!important;transform:translateX(calc(100% + 24px));transition:transform .22s ease;z-index:12}#customPanel.garage-panel-open{transform:translateX(0)}#garageCustomize{display:inline-flex;align-items:center;justify-content:center;position:absolute;top:max(28px,calc(env(safe-area-inset-top) + 6px));right:12px;z-index:13;min-height:38px;padding:6px 12px;border:1px solid #f0be7288;border-radius:10px;background:#0b1719df;color:#fff4dc;font-weight:800;letter-spacing:.7px}@media(orientation:portrait){#garage>div:first-child{max-width:calc(100vw - 150px)}#garage .choices{display:grid!important;grid-template-columns:1fr;bottom:max(10px,env(safe-area-inset-bottom))}#garage .cars{display:flex!important;justify-content:space-between}#customPanel{width:calc(100vw - 24px)!important;bottom:142px!important}}}';
  document.head.appendChild(style);
  document.body.appendChild(overlay);
  const busyText = overlay.querySelector('#mobileBusyText');

  function runAfterPaint(label, task) {
    busyText.textContent = label;
    overlay.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      try {
        task();
      } finally {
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
    const ratio = setting === 'high' ? 1.75 : setting === 'medium' ? 1.35 : 1.0;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.shadowMap.enabled = false;
    game.scene.fog.density = setting === 'low' ? .0022 : .0028;
    renderer.toneMappingExposure = 1.12;
    game.scene.traverse(object => {
      if (!object.isInstancedMesh || object.userData.htKeepAll) return;
      if (object.userData.htMobileBaseCount === undefined) object.userData.htMobileBaseCount = object.count;
      const qualityDetail = setting === 'low' ? .58 : setting === 'medium' ? .78 : .98;
      object.count = Math.max(1, Math.floor(object.userData.htMobileBaseCount * qualityDetail * detail));
    });
  }

  quality.onchange = setMobileQuality;
  setMobileQuality();

});

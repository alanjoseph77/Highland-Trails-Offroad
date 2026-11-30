window.addEventListener('load', () => {
  // Traffic has been removed, so its rescue action must not remain in Settings.
  [...document.querySelectorAll('#settings button')]
    .find(button => button.textContent.trim() === 'Attach rescue tow')
    ?.remove();

  if (!matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints === 0) return;

  const game = window.HighlandTrails;
  if (!game) return;

  const overlay = document.createElement('div');
  overlay.id = 'mobileBusy';
  overlay.hidden = true;
  overlay.setAttribute('role', 'status');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(10,18,16,.82);padding:24px;text-align:center;color:#f5f0e6;font:600 15px system-ui,Arial';
  overlay.innerHTML = '<div style="max-width:300px"><div style="width:36px;height:36px;margin:0 auto 14px;border:3px solid #d9ad7055;border-top-color:#d9ad70;border-radius:50%;animation:ht-spin .75s linear infinite"></div><strong id="mobileBusyText" style="display:block;letter-spacing:1px">Preparing trail…</strong><small style="display:block;margin-top:8px;color:#c7d0c8">Please wait</small></div>';
  const style = document.createElement('style');
  style.textContent = '@keyframes ht-spin{to{transform:rotate(360deg)}}#mobileBusy[hidden]{display:none!important}@media (pointer:coarse),(max-width:800px){#hud .top{top:max(34px,calc(env(safe-area-inset-top) + 8px))!important}#hud .mission{top:max(118px,calc(env(safe-area-inset-top) + 92px))!important}#settings{top:max(76px,calc(env(safe-area-inset-top) + 52px))!important}#customPanel{top:max(34px,calc(env(safe-area-inset-top) + 8px))!important}}';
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
    const carButton = event.target.closest?.('[data-car]');
    if (carButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!overlay.hidden || !carButton.onclick) return;
      const action = carButton.onclick;
      runAfterPaint(`Loading ${carButton.textContent.trim()}…`, () => action.call(carButton, event));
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
    const ratio = setting === 'high' ? 1.25 : 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.shadowMap.enabled = false;
    game.scene.fog.density = setting === 'low' ? .0027 : .0033;
    renderer.toneMappingExposure = 1.14;
    game.scene.traverse(object => {
      if (!object.isInstancedMesh) return;
      if (object.userData.htMobileBaseCount === undefined) object.userData.htMobileBaseCount = object.count;
      const qualityDetail = setting === 'low' ? .62 : setting === 'medium' ? .82 : 1;
      object.count = Math.max(1, Math.floor(object.userData.htMobileBaseCount * qualityDetail * detail));
    });
  }

  quality.onchange = setMobileQuality;
  setMobileQuality();

});

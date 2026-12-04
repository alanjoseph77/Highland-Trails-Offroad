// Adds a MISSIONS button to the garage when the game runs inside the Highland Trails app or on the website.
// The app shell (app/index.jsx) opens the Missions screen when it receives the message; the website opens the mission catalogue.
const mountMissionsEntry = () => {
  if (window.__HT_IN_MISSION) return; // already playing a mission
  const inApp = !!window.ReactNativeWebView || window.parent !== window;
  const start = document.getElementById('garageStart');
  if (!(inApp || window.__HT_SITE) || !start || document.getElementById('missionsOpen')) return;

  const openMissions = () => {
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage('HT_MISSIONS');
    else if (window.__HT_SITE) location.href = 'missions.html';
    else window.parent.postMessage({source: 'highland-trails', type: 'missions'}, '*');
  };

  const style = document.createElement('style');
  style.textContent = '#missionsOpen{margin:0;background:rgba(20,32,25,.92)!important;color:#f0be72!important;border:1px solid #f0be72!important;letter-spacing:1px;touch-action:manipulation;pointer-events:auto}';
  document.head.appendChild(style);

  const button = document.createElement('button');
  button.id = 'missionsOpen';
  button.type = 'button';
  button.className = 'start';
  button.textContent = 'MISSIONS ›';
  button.onclick = openMissions;
  start.insertAdjacentElement('afterend', button);

  // Open-world maps live on the home screen, not in the Missions list.
  const openForest = () => {
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage('HT_NEXT_MISSION:mission06');
    else if (window.__HT_SITE) location.href = 'mission-06.html';
    else window.parent.postMessage({source: 'highland-trails', type: 'nextMission', id: 'mission06'}, '*');
  };
  style.textContent += '#forestOpen{margin:0;background:#2f4a2c!important;color:#e9f3d8!important;border:1px solid #9fc48a!important;letter-spacing:1px;touch-action:manipulation;pointer-events:auto}';
  const forest = document.createElement('button');
  forest.id = 'forestOpen';
  forest.type = 'button';
  forest.className = 'start';
  forest.textContent = 'HIGHLAND FOREST ›';
  forest.title = 'Open-world forest map';
  forest.onclick = openForest;
  button.insertAdjacentElement('afterend', forest);
};
if (document.readyState === 'complete') mountMissionsEntry();
else window.addEventListener('load', mountMissionsEntry);

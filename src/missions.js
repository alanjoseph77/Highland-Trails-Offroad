import {mission01} from './missions.generated';

// Mission catalogue shown on the Missions screen. Playable missions provide `build(gameHtml)`, which wraps the
// app's own offline game build, so a mission adds only its own page (~55 KB) instead of a second copy of the game.
export const missions = [
  {
    id: 'mission01',
    number: '01',
    title: 'Mud Quarry',
    blurb: 'Split-grip ruts, deep churned mud and a recovery pit. Read the mud, then use 4L, lockers and traction control.',
    tags: ['Mud', '4L', 'Lockers'],
    difficulty: 'Medium',
    loading: 'Preparing Mission 01 · Mud Quarry…',
    build: gameHtml => withGame(mission01, gameHtml),
  },
  {id: 'mission02', number: '02', title: 'River Crossing', blurb: 'Ford the flooded river before the water rises. Find the shallow line and keep the engine dry.', tags: ['Water', 'Depth'], difficulty: 'Medium'},
  {id: 'mission03', number: '03', title: 'Rock Garden Crawl', blurb: 'Thread the Rubicon through tight boulders with low range, lockers and careful wheel placement.', tags: ['Rocks', '4L'], difficulty: 'Hard'},
  {id: 'mission04', number: '04', title: 'Night Rescue', blurb: 'Find a stranded SUV deep in the dark forest and winch it back to the trail.', tags: ['Night', 'Winch'], difficulty: 'Hard'},
  {id: 'mission05', number: '05', title: 'Monsoon Ghat Climb', blurb: 'Climb a slippery hill road in heavy rain without sliding back down the bends.', tags: ['Rain', 'Hill'], difficulty: 'Expert'},
];

export const missionById = id => missions.find(m => m.id === id && m.build);

// Embeds the game HTML as a JS string in front of the mission page's own script. "</" and the two JS line
// separators are escaped so the string can never close the <script> element or break the literal.
function withGame(page, gameHtml) {
  const LS = String.fromCharCode(0x2028), PS = String.fromCharCode(0x2029);
  const source = JSON.stringify(gameHtml).replace(/<\//g, '<\\/').split(LS).join('\\u2028').split(PS).join('\\u2029');
  const at = page.indexOf('<script>');
  if (at < 0) throw new Error('Mission page has no script');
  return page.slice(0, at) + '<script>window.__HT_GAME_SRC=' + source + ';</script>' + page.slice(at);
}

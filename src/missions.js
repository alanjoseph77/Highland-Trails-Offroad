import {buildMission01, buildMission02, buildMission03, buildMission04} from './missions.generated';

// Mission catalogue shown on the Missions screen. Playable missions provide `build(gameHtml)`, which patches the
// app's own offline game build into one mission page (the patches add ~50 KB, not a second copy of the game).
export const missions = [
  {
    id: 'mission01',
    number: '01',
    title: 'Mud Quarry',
    blurb: 'Split-grip ruts, deep churned mud and a recovery pit. Read the mud, then use 4L, lockers and traction control.',
    tags: ['Mud', '4L', 'Lockers'],
    difficulty: 'Medium',
    loading: 'Preparing Mission 01 · Mud Quarry…',
    build: gameHtml => buildMission01(gameHtml),
  },
  {
    id: 'mission02',
    number: '02',
    title: 'River Crossing',
    blurb: 'Ford the flooded river before the water rises. Find the shallow line and keep the engine dry.',
    tags: ['Water', 'Depth'],
    difficulty: 'Medium',
    loading: 'Preparing Mission 02 · River Crossing…',
    build: gameHtml => buildMission02(gameHtml),
  },
  {
    id: 'mission03',
    number: '03',
    title: 'Rock Garden Crawl',
    blurb: 'Thread the Rubicon through tight boulders with low range, lockers and careful wheel placement.',
    tags: ['Rocks', '4L'],
    difficulty: 'Hard',
    loading: 'Preparing Mission 03 · Rock Garden Crawl…',
    build: gameHtml => buildMission03(gameHtml),
  },
  {
    id: 'mission04',
    number: '04',
    title: 'Night Rescue',
    blurb: 'Find a stranded SUV deep in the dark forest and winch it back to the trail.',
    tags: ['Night', 'Winch'],
    difficulty: 'Hard',
    loading: 'Preparing Mission 04 · Night Rescue…',
    build: gameHtml => buildMission04(gameHtml),
  },
  {id: 'mission05', number: '05', title: 'Monsoon Ghat Climb', blurb: 'Climb a slippery hill road in heavy rain without sliding back down the bends.', tags: ['Rain', 'Hill'], difficulty: 'Expert'},
];

export const missionById = id => missions.find(m => m.id === id && m.build);

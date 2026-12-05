import {buildMission01, buildMission02, buildMission03, buildMission04, buildMission05, buildMission06, buildMission07} from './missions.generated';
import catalogue from './mission-catalogue.json';

const builders = {mission01: buildMission01, mission02: buildMission02, mission03: buildMission03, mission04: buildMission04, mission05: buildMission05, mission06: buildMission06, cliffside: buildMission07};

export const missions = catalogue.map(mission => ({
  ...mission,
  build: builders[mission.id],
}));

export const missionById = id => missions.find(m => m.id === id && m.build);

import type { BuildingConfig, UnitConfig, CounterMap } from './types';

export const TILE_SIZE = 32;
export const MAP_WIDTH = 40;
export const MAP_HEIGHT = 30;

export const INITIAL_GOLD = 500;
export const INITIAL_WOOD = 300;
export const INITIAL_POPULATION = 0;
export const INITIAL_MAX_POPULATION = 10;
export const INITIAL_WORKERS = 3;

export const BUILDING_CONFIGS: Record<string, BuildingConfig> = {
  base: {
    name: '基地',
    cost: { gold: 0, wood: 0 },
    hp: 1000,
    buildTime: 0,
    size: { width: 4, height: 4 },
    providesPopulation: 10,
    canTrain: ['worker'],
  },
  barracks: {
    name: '兵营',
    cost: { gold: 200, wood: 150 },
    hp: 500,
    buildTime: 10,
    size: { width: 3, height: 3 },
    canTrain: ['infantry', 'archer', 'cavalry'],
  },
  tower: {
    name: '防御塔',
    cost: { gold: 150, wood: 100 },
    hp: 300,
    buildTime: 8,
    size: { width: 2, height: 2 },
    attack: 15,
    range: 5,
    attackCooldown: 1,
  },
  wall: {
    name: '城墙',
    cost: { gold: 30, wood: 50 },
    hp: 200,
    buildTime: 3,
    size: { width: 1, height: 1 },
  },
};

export const UNIT_CONFIGS: Record<string, UnitConfig> = {
  worker: {
    name: '工人',
    cost: { gold: 50, wood: 0 },
    hp: 50,
    attack: 0,
    defense: 0,
    speed: 2,
    range: 0,
    visionRange: 4,
    trainTime: 5,
    attackCooldown: 1,
    gatherRate: 10,
    carryCapacity: 20,
  },
  infantry: {
    name: '步兵',
    cost: { gold: 80, wood: 0 },
    hp: 100,
    attack: 15,
    defense: 5,
    speed: 1.5,
    range: 1,
    visionRange: 5,
    trainTime: 6,
    attackCooldown: 1,
  },
  archer: {
    name: '弓箭手',
    cost: { gold: 100, wood: 30 },
    hp: 60,
    attack: 20,
    defense: 2,
    speed: 1.8,
    range: 4,
    visionRange: 6,
    trainTime: 7,
    attackCooldown: 1.2,
  },
  cavalry: {
    name: '骑兵',
    cost: { gold: 150, wood: 50 },
    hp: 80,
    attack: 25,
    defense: 3,
    speed: 3,
    range: 1,
    visionRange: 6,
    trainTime: 10,
    attackCooldown: 0.8,
  },
};

export const UNIT_COUNTERS: CounterMap = {
  worker: null,
  infantry: 'archer',
  archer: 'cavalry',
  cavalry: 'infantry',
};

export const COUNTER_DAMAGE_MULTIPLIER = 1.5;

export const TERRAIN_COLORS: Record<string, string> = {
  grass: '#4ade80',
  forest: '#166534',
  gold_mine: '#fbbf24',
  water: '#3b82f6',
  road: '#a3a3a3',
};

export const FACTION_COLORS: Record<string, { primary: string; secondary: string }> = {
  player: { primary: '#0d9488', secondary: '#99f6e4' },
  enemy: { primary: '#dc2626', secondary: '#fca5a5' },
};

export const GOLD_MINE_RESOURCES = 2000;
export const FOREST_WOOD_RESOURCES = 1000;

export const AI_DECISION_INTERVAL = 3;
export const AI_ATTACK_THRESHOLD = 5;
export const AI_EXPAND_INTERVAL = 15;

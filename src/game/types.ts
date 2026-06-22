export type Faction = 'player' | 'enemy';

export type TerrainType = 'grass' | 'forest' | 'gold_mine' | 'water' | 'road';

export type BuildingType = 'base' | 'barracks' | 'tower' | 'wall';

export type UnitType = 'worker' | 'infantry' | 'archer' | 'cavalry';

export type UnitState = 'idle' | 'moving' | 'gathering' | 'building' | 'attacking' | 'returning';

export interface Position {
  x: number;
  y: number;
}

export interface Tile {
  terrain: TerrainType;
  buildingId?: string;
  resources?: number;
  explored: Record<Faction, boolean>;
  visible: Record<Faction, boolean>;
}

export interface Building {
  id: string;
  type: BuildingType;
  faction: Faction;
  position: Position;
  hp: number;
  maxHp: number;
  buildProgress: number;
  buildTime: number;
  isComplete: boolean;
  trainQueue: UnitType[];
  trainProgress: number;
}

export interface Unit {
  id: string;
  type: UnitType;
  faction: Faction;
  position: Position;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  range: number;
  visionRange: number;
  state: UnitState;
  targetPosition?: Position;
  targetUnitId?: string;
  targetBuildingId?: string;
  gatheringResourceType?: 'gold' | 'wood';
  carryingResource?: { type: 'gold' | 'wood'; amount: number };
  attackCooldown: number;
  gatherCooldown: number;
  path?: Position[];
  pathIndex?: number;
}

export interface Resources {
  gold: number;
  wood: number;
  population: number;
  maxPopulation: number;
}

export interface GameState {
  map: Tile[][];
  mapWidth: number;
  mapHeight: number;
  buildings: Building[];
  units: Unit[];
  playerResources: Resources;
  enemyResources: Resources;
  selectedUnitIds: string[];
  selectedBuildingId?: string;
  gameTime: number;
  isPaused: boolean;
  gameSpeed: number;
  gameOver: boolean;
  winner?: Faction;
  buildMode?: BuildingType;
  cameraX: number;
  cameraY: number;
  tileSize: number;
}

export interface BuildingConfig {
  name: string;
  cost: { gold: number; wood: number };
  hp: number;
  buildTime: number;
  size: { width: number; height: number };
  providesPopulation?: number;
  canTrain?: UnitType[];
  attack?: number;
  range?: number;
  attackCooldown?: number;
}

export interface UnitConfig {
  name: string;
  cost: { gold: number; wood: number };
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  range: number;
  visionRange: number;
  trainTime: number;
  attackCooldown: number;
  gatherRate?: number;
  carryCapacity?: number;
}

export type CounterMap = Record<UnitType, UnitType | null>;

import type { Tile, TerrainType, Position, Faction } from './types';
import { MAP_WIDTH, MAP_HEIGHT, GOLD_MINE_RESOURCES, FOREST_WOOD_RESOURCES } from './constants';
import { randomInt } from '../utils/math';

export class MapSystem {
  static generateMap(): Tile[][] {
    const map: Tile[][] = [];

    for (let y = 0; y < MAP_HEIGHT; y++) {
      const row: Tile[] = [];
      for (let x = 0; x < MAP_WIDTH; x++) {
        row.push({
          terrain: 'grass',
          explored: { player: false, enemy: false },
          visible: { player: false, enemy: false },
        });
      }
      map.push(row);
    }

    this.generateForests(map);
    this.generateGoldMines(map);
    this.generateWater(map);
    this.generateRoads(map);

    return map;
  }

  private static generateForests(map: Tile[][]) {
    const forestCount = randomInt(8, 12);
    
    for (let i = 0; i < forestCount; i++) {
      const centerX = randomInt(3, MAP_WIDTH - 4);
      const centerY = randomInt(3, MAP_HEIGHT - 4);
      const size = randomInt(3, 7);

      for (let dy = -size; dy <= size; dy++) {
        for (let dx = -size; dx <= size; dx++) {
          const x = centerX + dx;
          const y = centerY + dy;
          
          if (x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT) {
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= size && Math.random() < 0.7) {
              map[y][x].terrain = 'forest';
              map[y][x].resources = FOREST_WOOD_RESOURCES;
            }
          }
        }
      }
    }
  }

  private static generateGoldMines(map: Tile[][]) {
    const mineCount = randomInt(4, 6);
    
    for (let i = 0; i < mineCount; i++) {
      const centerX = randomInt(5, MAP_WIDTH - 6);
      const centerY = randomInt(5, MAP_HEIGHT - 6);
      const size = randomInt(1, 2);

      for (let dy = -size; dy <= size; dy++) {
        for (let dx = -size; dx <= size; dx++) {
          const x = centerX + dx;
          const y = centerY + dy;
          
          if (x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT) {
            if (Math.abs(dx) + Math.abs(dy) <= size) {
              map[y][x].terrain = 'gold_mine';
              map[y][x].resources = GOLD_MINE_RESOURCES;
            }
          }
        }
      }
    }
  }

  private static generateWater(map: Tile[][]) {
    const lakeCount = randomInt(2, 4);
    
    for (let i = 0; i < lakeCount; i++) {
      const centerX = randomInt(5, MAP_WIDTH - 6);
      const centerY = randomInt(5, MAP_HEIGHT - 6);
      const size = randomInt(2, 4);

      for (let dy = -size; dy <= size; dy++) {
        for (let dx = -size; dx <= size; dx++) {
          const x = centerX + dx;
          const y = centerY + dy;
          
          if (x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT) {
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= size && Math.random() < 0.8) {
              map[y][x].terrain = 'water';
              map[y][x].resources = undefined;
            }
          }
        }
      }
    }
  }

  private static generateRoads(map: Tile[][]) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      const y = Math.floor(MAP_HEIGHT / 2) + randomInt(-1, 1);
      if (y >= 0 && y < MAP_HEIGHT && map[y][x].terrain === 'grass') {
        if (Math.random() < 0.6) {
          map[y][x].terrain = 'road';
        }
      }
    }
  }

  static isWalkable(x: number, y: number, map: Tile[][]): boolean {
    if (x < 0 || x >= MAP_WIDTH || y < 0 || y >= MAP_HEIGHT) return false;
    const tile = map[y][x];
    if (tile.terrain === 'water') return false;
    if (tile.buildingId) return false;
    return true;
  }

  static isBuildable(x: number, y: number, map: Tile[][]): boolean {
    if (x < 0 || x >= MAP_WIDTH || y < 0 || y >= MAP_HEIGHT) return false;
    const tile = map[y][x];
    if (tile.terrain === 'water') return false;
    if (tile.terrain === 'gold_mine') return false;
    if (tile.buildingId) return false;
    return true;
  }

  static hasResource(x: number, y: number, map: Tile[][]): 'gold' | 'wood' | null {
    if (x < 0 || x >= MAP_WIDTH || y < 0 || y >= MAP_HEIGHT) return null;
    const tile = map[y][x];
    if (tile.terrain === 'gold_mine' && (tile.resources ?? 0) > 0) return 'gold';
    if (tile.terrain === 'forest' && (tile.resources ?? 0) > 0) return 'wood';
    return null;
  }

  static gatherResource(x: number, y: number, amount: number, map: Tile[][]): number {
    const tile = map[y][x];
    if (!tile.resources) return 0;
    const gathered = Math.min(amount, tile.resources);
    tile.resources -= gathered;
    if (tile.resources <= 0) {
      tile.resources = 0;
      if (tile.terrain === 'forest') {
        tile.terrain = 'grass';
      }
    }
    return gathered;
  }

  static findNearestResource(
    position: Position,
    resourceType: 'gold' | 'wood',
    map: Tile[][]
  ): Position | null {
    let nearest: Position | null = null;
    let nearestDist = Infinity;

    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const tile = map[y][x];
        const hasType = resourceType === 'gold' 
          ? tile.terrain === 'gold_mine' 
          : tile.terrain === 'forest';
        
        if (hasType && (tile.resources ?? 0) > 0) {
          const dist = Math.sqrt(
            Math.pow(x - position.x, 2) + Math.pow(y - position.y, 2)
          );
          if (dist < nearestDist) {
            nearestDist = dist;
            nearest = { x, y };
          }
        }
      }
    }

    return nearest;
  }

  static clearAreaForBase(
    map: Tile[][],
    centerX: number,
    centerY: number,
    size: number
  ) {
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        const x = centerX + dx;
        const y = centerY + dy;
        if (x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT) {
          if (Math.abs(dx) <= size && Math.abs(dy) <= size) {
            map[y][x].terrain = 'grass';
            map[y][x].resources = undefined;
            map[y][x].buildingId = undefined;
          }
        }
      }
    }
  }
}

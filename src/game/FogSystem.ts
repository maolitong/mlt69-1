import type { Tile, Unit, Building, Faction, Position } from './types';
import { MAP_WIDTH, MAP_HEIGHT, BUILDING_CONFIGS } from './constants';
import { distance } from '../utils/math';

export class FogSystem {
  static resetFog(map: Tile[][]): void {
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        map[y][x].visible = { player: false, enemy: false };
      }
    }
  }

  static updateVisibility(
    map: Tile[][],
    units: Unit[],
    buildings: Building[],
    faction: Faction
  ): void {
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        map[y][x].visible[faction] = false;
      }
    }

    for (const unit of units) {
      if (unit.faction !== faction || unit.hp <= 0) continue;
      this.revealArea(map, unit.position, unit.visionRange, faction);
    }

    for (const building of buildings) {
      if (building.faction !== faction || !building.isComplete) continue;
      const config = BUILDING_CONFIGS[building.type];
      const centerX = building.position.x + config.size.width / 2;
      const centerY = building.position.y + config.size.height / 2;
      this.revealArea(map, { x: centerX, y: centerY }, 5, faction);
    }
  }

  static revealArea(
    map: Tile[][],
    center: Position,
    radius: number,
    faction: Faction
  ): void {
    const startX = Math.max(0, Math.floor(center.x - radius));
    const endX = Math.min(MAP_WIDTH - 1, Math.ceil(center.x + radius));
    const startY = Math.max(0, Math.floor(center.y - radius));
    const endY = Math.min(MAP_HEIGHT - 1, Math.ceil(center.y + radius));

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        const dist = distance(center, { x: x + 0.5, y: y + 0.5 });
        if (dist <= radius) {
          map[y][x].visible[faction] = true;
          map[y][x].explored[faction] = true;
        }
      }
    }
  }

  static isVisible(
    x: number,
    y: number,
    map: Tile[][],
    faction: Faction
  ): boolean {
    if (x < 0 || x >= MAP_WIDTH || y < 0 || y >= MAP_HEIGHT) return false;
    return map[y][x].visible[faction];
  }

  static isExplored(
    x: number,
    y: number,
    map: Tile[][],
    faction: Faction
  ): boolean {
    if (x < 0 || x >= MAP_WIDTH || y < 0 || y >= MAP_HEIGHT) return false;
    return map[y][x].explored[faction];
  }

  static revealAll(map: Tile[][], faction: Faction): void {
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        map[y][x].visible[faction] = true;
        map[y][x].explored[faction] = true;
      }
    }
  }
}

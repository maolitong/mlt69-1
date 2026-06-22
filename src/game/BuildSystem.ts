import type { Building, BuildingType, Position, Faction, Tile } from './types';
import { BUILDING_CONFIGS } from './constants';
import { generateId } from '../utils/math';
import { MapSystem } from './MapSystem';

export class BuildSystem {
  static createBuilding(
    type: BuildingType,
    faction: Faction,
    position: Position
  ): Building {
    const config = BUILDING_CONFIGS[type];
    return {
      id: generateId(),
      type,
      faction,
      position: { ...position },
      hp: config.hp,
      maxHp: config.hp,
      buildProgress: config.buildTime === 0 ? 1 : 0,
      buildTime: config.buildTime,
      isComplete: config.buildTime === 0,
      trainQueue: [],
      trainProgress: 0,
    };
  }

  static canPlaceBuilding(
    type: BuildingType,
    position: Position,
    map: Tile[][]
  ): boolean {
    const config = BUILDING_CONFIGS[type];
    const { width, height } = config.size;

    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        const x = Math.floor(position.x) + dx;
        const y = Math.floor(position.y) + dy;
        if (!MapSystem.isBuildable(x, y, map)) {
          return false;
        }
      }
    }
    return true;
  }

  static placeBuilding(
    building: Building,
    map: Tile[][]
  ): void {
    const config = BUILDING_CONFIGS[building.type];
    const { width, height } = config.size;

    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        const x = Math.floor(building.position.x) + dx;
        const y = Math.floor(building.position.y) + dy;
        if (map[y] && map[y][x]) {
          map[y][x].buildingId = building.id;
        }
      }
    }
  }

  static removeBuilding(
    building: Building,
    map: Tile[][]
  ): void {
    const config = BUILDING_CONFIGS[building.type];
    const { width, height } = config.size;

    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        const x = Math.floor(building.position.x) + dx;
        const y = Math.floor(building.position.y) + dy;
        if (map[y] && map[y][x] && map[y][x].buildingId === building.id) {
          map[y][x].buildingId = undefined;
        }
      }
    }
  }

  static updateBuildingProgress(
    building: Building,
    deltaTime: number
  ): boolean {
    if (building.isComplete) return false;

    building.buildProgress += deltaTime / building.buildTime;
    if (building.buildProgress >= 1) {
      building.buildProgress = 1;
      building.isComplete = true;
      return true;
    }
    return false;
  }

  static getBuildingCenter(building: Building): Position {
    const config = BUILDING_CONFIGS[building.type];
    return {
      x: building.position.x + config.size.width / 2,
      y: building.position.y + config.size.height / 2,
    };
  }

  static addToTrainQueue(building: Building, unitType: string): boolean {
    const config = BUILDING_CONFIGS[building.type];
    if (!config.canTrain?.includes(unitType as any)) return false;
    building.trainQueue.push(unitType as any);
    return true;
  }

  static updateTrainProgress(
    building: Building,
    deltaTime: number,
    unitConfigs: Record<string, any>
  ): string | null {
    if (!building.isComplete || building.trainQueue.length === 0) return null;

    const currentUnit = building.trainQueue[0];
    const unitConfig = unitConfigs[currentUnit];
    if (!unitConfig) return null;

    building.trainProgress += deltaTime;
    if (building.trainProgress >= unitConfig.trainTime) {
      building.trainProgress = 0;
      building.trainQueue.shift();
      return currentUnit;
    }
    return null;
  }

  static findBuildingById(buildings: Building[], id: string): Building | undefined {
    return buildings.find(b => b.id === id);
  }

  static getBuildingsByFaction(buildings: Building[], faction: Faction): Building[] {
    return buildings.filter(b => b.faction === faction && b.isComplete);
  }

  static getBuildingsByType(buildings: Building[], type: BuildingType): Building[] {
    return buildings.filter(b => b.type === type && b.isComplete);
  }
}

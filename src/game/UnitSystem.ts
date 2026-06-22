import type { Unit, UnitType, Position, Faction, Tile } from './types';
import { UNIT_CONFIGS } from './constants';
import { generateId, distance } from '../utils/math';
import { MapSystem } from './MapSystem';

export class UnitSystem {
  static createUnit(
    type: UnitType,
    faction: Faction,
    position: Position
  ): Unit {
    const config = UNIT_CONFIGS[type];
    return {
      id: generateId(),
      type,
      faction,
      position: { ...position },
      hp: config.hp,
      maxHp: config.hp,
      attack: config.attack,
      defense: config.defense,
      speed: config.speed,
      range: config.range,
      visionRange: config.visionRange,
      state: 'idle',
      attackCooldown: 0,
      gatherCooldown: 0,
    };
  }

  static moveToward(
    unit: Unit,
    target: Position,
    deltaTime: number,
    map: Tile[][]
  ): boolean {
    const dx = target.x - unit.position.x;
    const dy = target.y - unit.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 0.1) {
      return true;
    }

    const moveDistance = unit.speed * deltaTime;
    const moveX = (dx / dist) * moveDistance;
    const moveY = (dy / dist) * moveDistance;

    const newX = unit.position.x + moveX;
    const newY = unit.position.y + moveY;

    const tileX = Math.floor(newX);
    const tileY = Math.floor(newY);

    if (MapSystem.isWalkable(tileX, tileY, map)) {
      unit.position.x = newX;
      unit.position.y = newY;
      unit.state = 'moving';
    }

    return distance(unit.position, target) < 0.5;
  }

  static setMoveTarget(unit: Unit, target: Position): void {
    unit.targetPosition = { ...target };
    unit.state = 'moving';
    unit.targetUnitId = undefined;
    unit.targetBuildingId = undefined;
  }

  static setAttackTarget(unit: Unit, targetUnitId: string): void {
    unit.targetUnitId = targetUnitId;
    unit.state = 'attacking';
    unit.targetPosition = undefined;
    unit.targetBuildingId = undefined;
  }

  static setGatherTarget(unit: Unit, resourceType: 'gold' | 'wood', position: Position): void {
    unit.gatheringResourceType = resourceType;
    unit.targetPosition = { ...position };
    unit.state = 'moving';
    unit.targetUnitId = undefined;
    unit.targetBuildingId = undefined;
  }

  static stop(unit: Unit): void {
    unit.state = 'idle';
    unit.targetPosition = undefined;
    unit.targetUnitId = undefined;
    unit.targetBuildingId = undefined;
  }

  static updateCooldowns(unit: Unit, deltaTime: number): void {
    if (unit.attackCooldown > 0) {
      unit.attackCooldown = Math.max(0, unit.attackCooldown - deltaTime);
    }
    if (unit.gatherCooldown > 0) {
      unit.gatherCooldown = Math.max(0, unit.gatherCooldown - deltaTime);
    }
  }

  static findNearestEnemy(
    unit: Unit,
    units: Unit[],
    maxRange: number
  ): Unit | null {
    let nearest: Unit | null = null;
    let nearestDist = maxRange;

    for (const other of units) {
      if (other.faction === unit.faction) continue;
      if (other.hp <= 0) continue;

      const dist = distance(unit.position, other.position);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = other;
      }
    }

    return nearest;
  }

  static findUnitsByFaction(units: Unit[], faction: Faction): Unit[] {
    return units.filter(u => u.faction === faction && u.hp > 0);
  }

  static findUnitById(units: Unit[], id: string): Unit | undefined {
    return units.find(u => u.id === id);
  }

  static getUnitsInRange(
    position: Position,
    units: Unit[],
    range: number,
    faction?: Faction
  ): Unit[] {
    return units.filter(u => {
      if (faction && u.faction !== faction) return false;
      if (u.hp <= 0) return false;
      return distance(position, u.position) <= range;
    });
  }

  static findBasePosition(
    buildings: any[],
    faction: Faction
  ): Position | null {
    const base = buildings.find(b => b.type === 'base' && b.faction === faction && b.isComplete);
    if (!base) return null;
    return {
      x: base.position.x + 2,
      y: base.position.y + 2,
    };
  }
}

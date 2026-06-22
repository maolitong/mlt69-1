import type { Unit, Building } from './types';
import { UNIT_COUNTERS, COUNTER_DAMAGE_MULTIPLIER, UNIT_CONFIGS, BUILDING_CONFIGS } from './constants';
import { distance } from '../utils/math';

export class CombatSystem {
  static calculateDamage(
    attacker: Unit,
    defender: Unit
  ): number {
    let baseDamage = Math.max(1, attacker.attack - defender.defense);
    
    const counterTarget = UNIT_COUNTERS[attacker.type];
    if (counterTarget === defender.type) {
      baseDamage *= COUNTER_DAMAGE_MULTIPLIER;
    }

    return baseDamage;
  }

  static calculateBuildingDamage(
    attacker: Unit,
    building: Building
  ): number {
    return Math.max(1, attacker.attack * 0.8);
  }

  static canAttackUnit(
    attacker: Unit,
    target: Unit
  ): boolean {
    if (attacker.attack <= 0) return false;
    if (target.hp <= 0) return false;
    if (attacker.faction === target.faction) return false;
    return distance(attacker.position, target.position) <= attacker.range + 0.5;
  }

  static canAttackBuilding(
    attacker: Unit,
    building: Building
  ): boolean {
    if (attacker.attack <= 0) return false;
    if (building.hp <= 0) return false;
    if (attacker.faction === building.faction) return false;
    const buildingConfig = BUILDING_CONFIGS[building.type];
    const centerX = building.position.x + buildingConfig.size.width / 2;
    const centerY = building.position.y + buildingConfig.size.height / 2;
    const dist = distance(
      attacker.position,
      { x: centerX, y: centerY }
    );
    return dist <= attacker.range + buildingConfig.size.width / 2;
  }

  static attackUnit(
    attacker: Unit,
    defender: Unit
  ): boolean {
    if (attacker.attackCooldown > 0) return false;
    if (!this.canAttackUnit(attacker, defender)) return false;

    const damage = this.calculateDamage(attacker, defender);
    defender.hp -= damage;

    const config = UNIT_CONFIGS[attacker.type];
    attacker.attackCooldown = config.attackCooldown;

    return true;
  }

  static attackBuilding(
    attacker: Unit,
    building: Building
  ): boolean {
    if (attacker.attackCooldown > 0) return false;
    if (!this.canAttackBuilding(attacker, building)) return false;

    const damage = this.calculateBuildingDamage(attacker, building);
    building.hp -= damage;

    const config = UNIT_CONFIGS[attacker.type];
    attacker.attackCooldown = config.attackCooldown;

    return true;
  }

  static towerAttack(
    tower: Building,
    units: Unit[],
    deltaTime: number
  ): void {
    if (!tower.isComplete) return;

    const config = BUILDING_CONFIGS[tower.type];
    if (!config.attack || !config.range || !config.attackCooldown) return;

    (tower as any).attackCooldown = ((tower as any).attackCooldown || 0) - deltaTime;
    
    if ((tower as any).attackCooldown > 0) return;

    const centerX = tower.position.x + config.size.width / 2;
    const centerY = tower.position.y + config.size.height / 2;

    let nearestEnemy: Unit | null = null;
    let nearestDist = Infinity;

    for (const unit of units) {
      if (unit.faction === tower.faction) continue;
      if (unit.hp <= 0) continue;

      const dist = distance(
        { x: centerX, y: centerY },
        unit.position
      );

      if (dist <= config.range && dist < nearestDist) {
        nearestDist = dist;
        nearestEnemy = unit;
      }
    }

    if (nearestEnemy) {
      nearestEnemy.hp -= config.attack;
      (tower as any).attackCooldown = config.attackCooldown;
    }
  }

  static isUnitDead(unit: Unit): boolean {
    return unit.hp <= 0;
  }

  static isBuildingDead(building: Building): boolean {
    return building.hp <= 0;
  }
}

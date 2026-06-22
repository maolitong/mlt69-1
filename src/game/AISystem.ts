import type { Unit, Building, Tile, Resources, Position, Faction } from './types';
import { UNIT_CONFIGS, BUILDING_CONFIGS, AI_DECISION_INTERVAL, AI_ATTACK_THRESHOLD } from './constants';
import { MapSystem } from './MapSystem';
import { UnitSystem } from './UnitSystem';
import { BuildSystem } from './BuildSystem';
import { ResourceSystem } from './ResourceSystem';
import { distance } from '../utils/math';

export class AISystem {
  private lastDecisionTime: number = 0;
  private lastExpandTime: number = 0;
  private faction: Faction = 'enemy';

  constructor(faction: Faction = 'enemy') {
    this.faction = faction;
  }

  update(
    gameTime: number,
    map: Tile[][],
    units: Unit[],
    buildings: Building[],
    resources: Resources
  ): {
    actions: AIAction[];
    newResources: Resources;
  } {
    const actions: AIAction[] = [];
    let newResources = { ...resources };

    this.assignWorkersToGather(units, buildings, map, actions);

    if (gameTime - this.lastDecisionTime >= AI_DECISION_INTERVAL) {
      this.lastDecisionTime = gameTime;

      this.makeBuildingDecisions(units, buildings, resources, map, actions, newResources);

      this.makeUnitTrainingDecisions(buildings, resources, actions, newResources);

      this.makeAttackDecisions(units, buildings, map, actions);
    }

    return { actions, newResources };
  }

  private assignWorkersToGather(
    units: Unit[],
    buildings: Building[],
    map: Tile[][],
    actions: AIAction[]
  ): void {
    const workers = units.filter(
      u => u.faction === this.faction && u.type === 'worker' && u.hp > 0
    );

    const idleWorkers = workers.filter(w => w.state === 'idle' || !w.targetPosition);

    for (const worker of idleWorkers) {
      const needGold = Math.random() < 0.6;
      const resourceType = needGold ? 'gold' : 'wood';

      const nearestResource = MapSystem.findNearestResource(
        worker.position,
        resourceType,
        map
      );

      if (nearestResource) {
        actions.push({
          type: 'gather',
          unitId: worker.id,
          resourceType,
          targetPosition: nearestResource,
        });
      }
    }

    const returningWorkers = workers.filter(w => w.state === 'returning' && w.carryingResource);
    for (const worker of returningWorkers) {
      const base = buildings.find(
        b => b.type === 'base' && b.faction === this.faction && b.isComplete
      );
      if (base && worker.targetPosition) {
        const baseCenter = BuildSystem.getBuildingCenter(base);
        const dist = distance(worker.position, baseCenter);
        if (dist < 2) {
          actions.push({
            type: 'deposit',
            unitId: worker.id,
          });
        }
      }
    }
  }

  private makeBuildingDecisions(
    units: Unit[],
    buildings: Building[],
    resources: Resources,
    map: Tile[][],
    actions: AIAction[],
    newResources: Resources
  ): void {
    const aiBuildings = buildings.filter(b => b.faction === this.faction);
    const barracksCount = aiBuildings.filter(b => b.type === 'barracks' && b.isComplete).length;
    const towerCount = aiBuildings.filter(b => b.type === 'tower' && b.isComplete).length;

    const base = buildings.find(b => b.type === 'base' && b.faction === this.faction && b.isComplete);
    if (!base) return;

    const baseCenter = BuildSystem.getBuildingCenter(base);

    if (barracksCount < 2 && ResourceSystem.canAfford(newResources, BUILDING_CONFIGS.barracks.cost)) {
      const buildPosition = this.findBuildPositionNear(baseCenter, map, 3, 5, 'barracks');
      if (buildPosition) {
        actions.push({
          type: 'build',
          buildingType: 'barracks',
          position: buildPosition,
        });
        newResources.gold -= BUILDING_CONFIGS.barracks.cost.gold;
        newResources.wood -= BUILDING_CONFIGS.barracks.cost.wood;
        return;
      }
    }

    if (towerCount < 3 && ResourceSystem.canAfford(newResources, BUILDING_CONFIGS.tower.cost)) {
      const buildPosition = this.findBuildPositionNear(baseCenter, map, 4, 8, 'tower');
      if (buildPosition) {
        actions.push({
          type: 'build',
          buildingType: 'tower',
          position: buildPosition,
        });
        newResources.gold -= BUILDING_CONFIGS.tower.cost.gold;
        newResources.wood -= BUILDING_CONFIGS.tower.cost.wood;
        return;
      }
    }
  }

  private findBuildPositionNear(
    center: Position,
    map: Tile[][],
    minDist: number,
    maxDist: number,
    buildingType: string
  ): Position | null {
    const config = BUILDING_CONFIGS[buildingType];
    if (!config) return null;

    for (let attempt = 0; attempt < 20; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = minDist + Math.random() * (maxDist - minDist);
      const x = Math.floor(center.x + Math.cos(angle) * dist);
      const y = Math.floor(center.y + Math.sin(angle) * dist);

      if (BuildSystem.canPlaceBuilding(buildingType as any, { x, y }, map)) {
        return { x, y };
      }
    }
    return null;
  }

  private makeUnitTrainingDecisions(
    buildings: Building[],
    resources: Resources,
    actions: AIAction[],
    newResources: Resources
  ): void {
    const barracks = buildings.filter(
      b => b.type === 'barracks' && b.faction === this.faction && b.isComplete
    );
    const bases = buildings.filter(
      b => b.type === 'base' && b.faction === this.faction && b.isComplete
    );

    const workers = buildings
      .filter(b => b.faction === this.faction)
      .reduce((sum, b) => sum + b.trainQueue.filter(t => t === 'worker').length, 0);

    if (bases.length > 0 && workers < 6 && ResourceSystem.canAfford(newResources, UNIT_CONFIGS.worker.cost) && ResourceSystem.hasPopulationSpace(newResources)) {
      const base = bases[0];
      if (base.trainQueue.length < 3) {
        actions.push({
          type: 'train',
          buildingId: base.id,
          unitType: 'worker',
        });
        newResources.gold -= UNIT_CONFIGS.worker.cost.gold;
        newResources.wood -= UNIT_CONFIGS.worker.cost.wood;
        newResources.population += 1;
      }
    }

    for (const barrack of barracks) {
      if (barrack.trainQueue.length >= 3) continue;

      const unitTypes = ['infantry', 'archer', 'cavalry'];
      const randomType = unitTypes[Math.floor(Math.random() * unitTypes.length)];
      const config = UNIT_CONFIGS[randomType];

      if (ResourceSystem.canAfford(newResources, config.cost) && ResourceSystem.hasPopulationSpace(newResources)) {
        actions.push({
          type: 'train',
          buildingId: barrack.id,
          unitType: randomType as any,
        });
        newResources.gold -= config.cost.gold;
        newResources.wood -= config.cost.wood;
        newResources.population += 1;
      }
    }
  }

  private makeAttackDecisions(
    units: Unit[],
    buildings: Building[],
    map: Tile[][],
    actions: AIAction[]
  ): void {
    const aiUnits = units.filter(
      u => u.faction === this.faction && u.type !== 'worker' && u.hp > 0
    );

    if (aiUnits.length < AI_ATTACK_THRESHOLD) return;

    const playerBase = buildings.find(
      b => b.type === 'base' && b.faction !== this.faction && b.isComplete
    );

    if (!playerBase) return;

    const idleMilitary = aiUnits.filter(u => u.state === 'idle' || u.state === 'moving');
    const attackGroupSize = Math.min(idleMilitary.length, AI_ATTACK_THRESHOLD + 2);

    if (attackGroupSize >= AI_ATTACK_THRESHOLD) {
      const group = idleMilitary.slice(0, attackGroupSize);
      const targetCenter = BuildSystem.getBuildingCenter(playerBase);

      for (const unit of group) {
        actions.push({
          type: 'attack',
          unitId: unit.id,
          targetPosition: targetCenter,
          targetBuildingId: playerBase.id,
        });
      }
    }
  }
}

export interface AIAction {
  type: 'gather' | 'build' | 'train' | 'attack' | 'deposit' | 'move';
  unitId?: string;
  buildingId?: string;
  buildingType?: string;
  unitType?: string;
  resourceType?: 'gold' | 'wood';
  targetPosition?: Position;
  targetBuildingId?: string;
  position?: Position;
}

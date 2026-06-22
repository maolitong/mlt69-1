import type {
  GameState,
  Unit,
  Building,
  Tile,
  Position,
  Faction,
  UnitType,
  BuildingType,
  Resources,
} from './types';
import {
  TILE_SIZE,
  MAP_WIDTH,
  MAP_HEIGHT,
  INITIAL_WORKERS,
  UNIT_CONFIGS,
  BUILDING_CONFIGS,
} from './constants';
import { MapSystem } from './MapSystem';
import { BuildSystem } from './BuildSystem';
import { UnitSystem } from './UnitSystem';
import { CombatSystem } from './CombatSystem';
import { FogSystem } from './FogSystem';
import { ResourceSystem } from './ResourceSystem';
import { AISystem } from './AISystem';
import { distance, generateId } from '../utils/math';

export class GameEngine {
  state: GameState;
  private aiSystem: AISystem;

  constructor() {
    this.state = this.createInitialState();
    this.aiSystem = new AISystem('enemy');
  }

  private createInitialState(): GameState {
    const map = MapSystem.generateMap();

    const playerBasePos = { x: 4, y: Math.floor(MAP_HEIGHT / 2) - 2 };
    const enemyBasePos = { x: MAP_WIDTH - 8, y: Math.floor(MAP_HEIGHT / 2) - 2 };

    MapSystem.clearAreaForBase(map, playerBasePos.x + 2, playerBasePos.y + 2, 5);
    MapSystem.clearAreaForBase(map, enemyBasePos.x + 2, enemyBasePos.y + 2, 5);

    const buildings: Building[] = [];
    const units: Unit[] = [];

    const playerBase = BuildSystem.createBuilding('base', 'player', playerBasePos);
    playerBase.isComplete = true;
    playerBase.buildProgress = 1;
    buildings.push(playerBase);
    BuildSystem.placeBuilding(playerBase, map);

    const enemyBase = BuildSystem.createBuilding('base', 'enemy', enemyBasePos);
    enemyBase.isComplete = true;
    enemyBase.buildProgress = 1;
    buildings.push(enemyBase);
    BuildSystem.placeBuilding(enemyBase, map);

    for (let i = 0; i < INITIAL_WORKERS; i++) {
      const worker = UnitSystem.createUnit('worker', 'player', {
        x: playerBasePos.x + 2 + (i - 1) * 1.5,
        y: playerBasePos.y + 5,
      });
      units.push(worker);
    }

    for (let i = 0; i < INITIAL_WORKERS; i++) {
      const worker = UnitSystem.createUnit('worker', 'enemy', {
        x: enemyBasePos.x + 2 + (i - 1) * 1.5,
        y: enemyBasePos.y + 5,
      });
      units.push(worker);
    }

    const playerResources = ResourceSystem.createInitialResources();
    playerResources.population = INITIAL_WORKERS;

    const enemyResources = ResourceSystem.createInitialResources();
    enemyResources.population = INITIAL_WORKERS;

    const state: GameState = {
      map,
      mapWidth: MAP_WIDTH,
      mapHeight: MAP_HEIGHT,
      buildings,
      units,
      playerResources,
      enemyResources,
      selectedUnitIds: [],
      gameTime: 0,
      isPaused: false,
      gameSpeed: 1,
      gameOver: false,
      cameraX: playerBasePos.x - 10,
      cameraY: playerBasePos.y - 8,
      tileSize: TILE_SIZE,
    };

    FogSystem.updateVisibility(map, units, buildings, 'player');
    FogSystem.updateVisibility(map, units, buildings, 'enemy');

    return state;
  }

  update(deltaTime: number): void {
    if (this.state.isPaused || this.state.gameOver) return;

    const dt = deltaTime * this.state.gameSpeed;
    this.state.gameTime += dt;

    this.updateUnits(dt);
    this.updateBuildings(dt);
    this.updateCombat(dt);
    this.updateAI(dt);
    this.updateFog();
    this.checkWinCondition();
    this.cleanupDeadEntities();
  }

  private updateUnits(deltaTime: number): void {
    const { map, buildings, units } = this.state;

    for (const unit of units) {
      if (unit.hp <= 0) continue;

      UnitSystem.updateCooldowns(unit, deltaTime);

      if (unit.type === 'worker') {
        this.updateWorker(unit, deltaTime);
      } else {
        this.updateMilitaryUnit(unit, deltaTime);
      }
    }
  }

  private updateWorker(unit: Unit, deltaTime: number): void {
    const { map, buildings } = this.state;

    if (unit.state === 'moving' && unit.targetPosition) {
      const arrived = UnitSystem.moveToward(unit, unit.targetPosition, deltaTime, map);

      if (arrived) {
        if (unit.gatheringResourceType && !unit.carryingResource) {
          unit.state = 'gathering';
          unit.gatherCooldown = 1;
        } else if (unit.carryingResource) {
          unit.state = 'returning';
        } else {
          unit.state = 'idle';
          unit.targetPosition = undefined;
        }
      }
    } else if (unit.state === 'gathering') {
      if (unit.gatherCooldown <= 0) {
        const tileX = Math.floor(unit.position.x);
        const tileY = Math.floor(unit.position.y);
        const resourceType = unit.gatheringResourceType;

        if (resourceType) {
          const config = UNIT_CONFIGS.worker;
          const gatherAmount = config.gatherRate || 10;
          const carried = unit.carryingResource?.amount || 0;
          const capacity = config.carryCapacity || 20;
          const canGather = Math.min(gatherAmount, capacity - carried);

          const gathered = MapSystem.gatherResource(tileX, tileY, canGather, map);

          if (gathered > 0) {
            unit.carryingResource = {
              type: resourceType,
              amount: carried + gathered,
            };
          }

          if ((unit.carryingResource?.amount || 0) >= capacity || !MapSystem.hasResource(tileX, tileY, map)) {
            const base = buildings.find(
              b => b.type === 'base' && b.faction === unit.faction && b.isComplete
            );
            if (base) {
              const baseCenter = BuildSystem.getBuildingCenter(base);
              unit.targetPosition = baseCenter;
              unit.state = 'moving';
            } else {
              unit.state = 'idle';
            }
          } else {
            unit.gatherCooldown = 1;
          }
        }
      }
    } else if (unit.state === 'returning' && unit.carryingResource) {
      const base = buildings.find(
        b => b.type === 'base' && b.faction === unit.faction && b.isComplete
      );

      if (base) {
        const baseCenter = BuildSystem.getBuildingCenter(base);
        const dist = distance(unit.position, baseCenter);

        if (dist < 2) {
          const resources = this.getResources(unit.faction);
          const newResources = ResourceSystem.addResource(
            resources,
            unit.carryingResource.type,
            unit.carryingResource.amount
          );
          this.setResources(unit.faction, newResources);

          unit.carryingResource = undefined;

          if (unit.gatheringResourceType) {
            const nearestResource = MapSystem.findNearestResource(
              unit.position,
              unit.gatheringResourceType,
              map
            );
            if (nearestResource) {
              unit.targetPosition = nearestResource;
              unit.state = 'moving';
            } else {
              unit.state = 'idle';
            }
          } else {
            unit.state = 'idle';
          }
        } else if (!unit.targetPosition) {
          unit.targetPosition = baseCenter;
          unit.state = 'moving';
        } else {
          UnitSystem.moveToward(unit, unit.targetPosition, deltaTime, map);
        }
      } else {
        unit.state = 'idle';
      }
    }
  }

  private updateMilitaryUnit(unit: Unit, deltaTime: number): void {
    const { map, units, buildings } = this.state;

    const nearestEnemy = UnitSystem.findNearestEnemy(unit, units, unit.visionRange);

    if (nearestEnemy && unit.attack > 0) {
      if (CombatSystem.canAttackUnit(unit, nearestEnemy)) {
        unit.state = 'attacking';
        unit.targetUnitId = nearestEnemy.id;
        CombatSystem.attackUnit(unit, nearestEnemy);
      } else {
        unit.state = 'moving';
        unit.targetPosition = { ...nearestEnemy.position };
        unit.targetUnitId = nearestEnemy.id;
        UnitSystem.moveToward(unit, nearestEnemy.position, deltaTime, map);
      }
      return;
    }

    if (unit.state === 'moving' && unit.targetPosition) {
      const arrived = UnitSystem.moveToward(unit, unit.targetPosition, deltaTime, map);
      if (arrived) {
        if (unit.targetBuildingId) {
          const targetBuilding = buildings.find(b => b.id === unit.targetBuildingId);
          if (targetBuilding && CombatSystem.canAttackBuilding(unit, targetBuilding)) {
            unit.state = 'attacking';
            CombatSystem.attackBuilding(unit, targetBuilding);
          } else if (targetBuilding) {
            unit.state = 'moving';
          } else {
            unit.state = 'idle';
            unit.targetPosition = undefined;
            unit.targetBuildingId = undefined;
          }
        } else {
          unit.state = 'idle';
          unit.targetPosition = undefined;
        }
      }
    } else if (unit.state === 'attacking' && unit.targetBuildingId) {
      const targetBuilding = buildings.find(b => b.id === unit.targetBuildingId);
      if (targetBuilding && targetBuilding.hp > 0) {
        if (CombatSystem.canAttackBuilding(unit, targetBuilding)) {
          CombatSystem.attackBuilding(unit, targetBuilding);
        } else {
          const config = BUILDING_CONFIGS[targetBuilding.type];
          const centerX = targetBuilding.position.x + config.size.width / 2;
          const centerY = targetBuilding.position.y + config.size.height / 2;
          unit.targetPosition = { x: centerX, y: centerY };
          unit.state = 'moving';
        }
      } else {
        unit.state = 'idle';
        unit.targetBuildingId = undefined;
      }
    }
  }

  private updateBuildings(deltaTime: number): void {
    const { buildings, map } = this.state;

    for (const building of buildings) {
      const justCompleted = BuildSystem.updateBuildingProgress(building, deltaTime);
      
      if (justCompleted) {
        const config = BUILDING_CONFIGS[building.type];
        if (config.providesPopulation) {
          const resources = this.getResources(building.faction);
          const newResources = ResourceSystem.addMaxPopulation(resources, config.providesPopulation);
          this.setResources(building.faction, newResources);
        }
      }

      if (building.type === 'tower') {
        CombatSystem.towerAttack(building, this.state.units, deltaTime);
      }

      if (building.trainQueue.length > 0 && building.isComplete) {
        const trainedUnitType = BuildSystem.updateTrainProgress(
          building,
          deltaTime,
          UNIT_CONFIGS
        );

        if (trainedUnitType) {
          const config = BUILDING_CONFIGS[building.type];
          const spawnX = building.position.x + config.size.width / 2;
          const spawnY = building.position.y + config.size.height + 1;

          const newUnit = UnitSystem.createUnit(
            trainedUnitType as UnitType,
            building.faction,
            { x: spawnX, y: spawnY }
          );
          this.state.units.push(newUnit);
        }
      }
    }
  }

  private updateCombat(deltaTime: number): void {
    // 主要战斗逻辑在单位更新中处理
  }

  private updateAI(deltaTime: number): void {
    const { gameTime, map, units, buildings, enemyResources } = this.state;

    const { actions, newResources } = this.aiSystem.update(
      gameTime,
      map,
      units,
      buildings,
      enemyResources
    );

    this.state.enemyResources = newResources;

    for (const action of actions) {
      this.executeAIAction(action);
    }
  }

  private executeAIAction(action: any): void {
    const { units, buildings, map } = this.state;

    switch (action.type) {
      case 'gather': {
        const unit = units.find(u => u.id === action.unitId);
        if (unit && action.targetPosition) {
          UnitSystem.setGatherTarget(unit, action.resourceType, action.targetPosition);
        }
        break;
      }
      case 'build': {
        if (action.position && action.buildingType) {
          const building = BuildSystem.createBuilding(
            action.buildingType as BuildingType,
            'enemy',
            action.position
          );
          buildings.push(building);
          BuildSystem.placeBuilding(building, map);
        }
        break;
      }
      case 'train': {
        const building = buildings.find(b => b.id === action.buildingId);
        if (building && action.unitType) {
          BuildSystem.addToTrainQueue(building, action.unitType);
        }
        break;
      }
      case 'attack': {
        const unit = units.find(u => u.id === action.unitId);
        if (unit && action.targetPosition) {
          unit.targetPosition = { ...action.targetPosition };
          unit.targetBuildingId = action.targetBuildingId;
          unit.state = 'moving';
        }
        break;
      }
    }
  }

  private updateFog(): void {
    const { map, units, buildings } = this.state;
    FogSystem.resetFog(map);
    FogSystem.updateVisibility(map, units, buildings, 'player');
    FogSystem.updateVisibility(map, units, buildings, 'enemy');
  }

  private checkWinCondition(): void {
    const { buildings } = this.state;

    const playerBase = buildings.find(
      b => b.type === 'base' && b.faction === 'player' && b.hp > 0
    );
    const enemyBase = buildings.find(
      b => b.type === 'base' && b.faction === 'enemy' && b.hp > 0
    );

    if (!playerBase) {
      this.state.gameOver = true;
      this.state.winner = 'enemy';
    } else if (!enemyBase) {
      this.state.gameOver = true;
      this.state.winner = 'player';
    }
  }

  private cleanupDeadEntities(): void {
    const { units, buildings, map } = this.state;

    this.state.units = units.filter(u => {
      if (u.hp <= 0) {
        const resources = this.getResources(u.faction);
        const newResources = ResourceSystem.removePopulation(resources, 1);
        this.setResources(u.faction, newResources);
        return false;
      }
      return true;
    });

    this.state.buildings = buildings.filter(b => {
      if (b.hp <= 0) {
        BuildSystem.removeBuilding(b, map);
        const config = BUILDING_CONFIGS[b.type];
        if (config.providesPopulation && b.isComplete) {
          const resources = this.getResources(b.faction);
          const newResources = ResourceSystem.removeMaxPopulation(
            resources,
            config.providesPopulation
          );
          this.setResources(b.faction, newResources);
        }
        return false;
      }
      return true;
    });
  }

  getResources(faction: Faction): Resources {
    return faction === 'player'
      ? { ...this.state.playerResources }
      : { ...this.state.enemyResources };
  }

  setResources(faction: Faction, resources: Resources): void {
    if (faction === 'player') {
      this.state.playerResources = resources;
    } else {
      this.state.enemyResources = resources;
    }
  }

  selectUnit(unitId: string): void {
    this.state.selectedUnitIds = [unitId];
    this.state.selectedBuildingId = undefined;
  }

  selectUnits(unitIds: string[]): void {
    this.state.selectedUnitIds = unitIds;
    this.state.selectedBuildingId = undefined;
  }

  selectBuilding(buildingId: string): void {
    this.state.selectedBuildingId = buildingId;
    this.state.selectedUnitIds = [];
  }

  clearSelection(): void {
    this.state.selectedUnitIds = [];
    this.state.selectedBuildingId = undefined;
  }

  moveSelectedUnits(target: Position): void {
    const { units } = this.state;

    for (const unitId of this.state.selectedUnitIds) {
      const unit = units.find(u => u.id === unitId);
      if (unit && unit.faction === 'player') {
        UnitSystem.setMoveTarget(unit, target);
      }
    }
  }

  buildBuilding(type: BuildingType, position: Position): boolean {
    const { map, buildings, playerResources } = this.state;
    const config = BUILDING_CONFIGS[type];

    if (!ResourceSystem.canAfford(playerResources, config.cost)) return false;
    if (!BuildSystem.canPlaceBuilding(type, position, map)) return false;

    const building = BuildSystem.createBuilding(type, 'player', position);
    buildings.push(building);
    BuildSystem.placeBuilding(building, map);

    this.state.playerResources = ResourceSystem.spendResources(playerResources, config.cost);
    this.state.buildMode = undefined;

    return true;
  }

  trainUnit(buildingId: string, unitType: UnitType): boolean {
    const { buildings, playerResources } = this.state;
    const building = buildings.find(b => b.id === buildingId);

    if (!building || building.faction !== 'player') return false;
    if (!building.isComplete) return false;

    const config = UNIT_CONFIGS[unitType];
    if (!ResourceSystem.canAfford(playerResources, config.cost)) return false;
    if (!ResourceSystem.hasPopulationSpace(playerResources)) return false;

    const added = BuildSystem.addToTrainQueue(building, unitType);
    if (!added) return false;

    this.state.playerResources = ResourceSystem.spendResources(playerResources, config.cost);
    this.state.playerResources.population += 1;

    return true;
  }

  setBuildMode(type: BuildingType | undefined): void {
    this.state.buildMode = type;
  }

  togglePause(): void {
    this.state.isPaused = !this.state.isPaused;
  }

  setGameSpeed(speed: number): void {
    this.state.gameSpeed = Math.max(0.5, Math.min(3, speed));
  }

  getUnitsByFaction(faction: Faction): Unit[] {
    return this.state.units.filter(u => u.faction === faction && u.hp > 0);
  }

  getBuildingsByFaction(faction: Faction): Building[] {
    return this.state.buildings.filter(b => b.faction === faction && b.hp > 0);
  }

  findUnitAtPosition(pos: Position, faction?: Faction): Unit | null {
    for (const unit of this.state.units) {
      if (unit.hp <= 0) continue;
      if (faction && unit.faction !== faction) continue;

      const dist = distance(unit.position, pos);
      if (dist < 0.5) return unit;
    }
    return null;
  }

  findBuildingAtPosition(pos: Position, faction?: Faction): Building | null {
    const tileX = Math.floor(pos.x);
    const tileY = Math.floor(pos.y);

    if (tileY < 0 || tileY >= MAP_HEIGHT || tileX < 0 || tileX >= MAP_WIDTH) return null;

    const tile = this.state.map[tileY][tileX];
    if (!tile.buildingId) return null;

    const building = this.state.buildings.find(b => b.id === tile.buildingId);
    if (!building) return null;
    if (faction && building.faction !== faction) return null;

    return building;
  }

  moveCamera(dx: number, dy: number): void {
    this.state.cameraX += dx;
    this.state.cameraY += dy;

    this.state.cameraX = Math.max(0, Math.min(MAP_WIDTH - 20, this.state.cameraX));
    this.state.cameraY = Math.max(0, Math.min(MAP_HEIGHT - 15, this.state.cameraY));
  }

  setCamera(x: number, y: number): void {
    this.state.cameraX = Math.max(0, Math.min(MAP_WIDTH - 20, x));
    this.state.cameraY = Math.max(0, Math.min(MAP_HEIGHT - 15, y));
  }
}

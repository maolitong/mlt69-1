import type { Resources } from './types';
import { INITIAL_GOLD, INITIAL_WOOD, INITIAL_POPULATION, INITIAL_MAX_POPULATION } from './constants';

export class ResourceSystem {
  static createInitialResources(): Resources {
    return {
      gold: INITIAL_GOLD,
      wood: INITIAL_WOOD,
      population: INITIAL_POPULATION,
      maxPopulation: INITIAL_MAX_POPULATION,
    };
  }

  static canAfford(resources: Resources, cost: { gold: number; wood: number }): boolean {
    return resources.gold >= cost.gold && resources.wood >= cost.wood;
  }

  static spendResources(resources: Resources, cost: { gold: number; wood: number }): Resources {
    return {
      ...resources,
      gold: resources.gold - cost.gold,
      wood: resources.wood - cost.wood,
    };
  }

  static addResource(resources: Resources, type: 'gold' | 'wood', amount: number): Resources {
    return {
      ...resources,
      [type]: resources[type] + amount,
    };
  }

  static addPopulation(resources: Resources, amount: number): Resources {
    return {
      ...resources,
      population: resources.population + amount,
    };
  }

  static removePopulation(resources: Resources, amount: number): Resources {
    return {
      ...resources,
      population: Math.max(0, resources.population - amount),
    };
  }

  static addMaxPopulation(resources: Resources, amount: number): Resources {
    return {
      ...resources,
      maxPopulation: resources.maxPopulation + amount,
    };
  }

  static removeMaxPopulation(resources: Resources, amount: number): Resources {
    return {
      ...resources,
      maxPopulation: Math.max(0, resources.maxPopulation - amount),
    };
  }

  static hasPopulationSpace(resources: Resources, count: number = 1): boolean {
    return resources.population + count <= resources.maxPopulation;
  }
}

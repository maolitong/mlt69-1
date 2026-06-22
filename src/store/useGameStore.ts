import { create } from 'zustand';
import type { GameState, Position, BuildingType, UnitType } from '../game/types';
import { GameEngine } from '../game/GameEngine';

interface GameStore {
  gameEngine: GameEngine | null;
  gameState: GameState | null;
  isGameStarted: boolean;
  isPaused: boolean;
  gameSpeed: number;
  
  initGame: () => void;
  startGame: () => void;
  update: (deltaTime: number) => void;
  
  selectUnit: (unitId: string) => void;
  selectUnits: (unitIds: string[]) => void;
  selectBuilding: (buildingId: string) => void;
  clearSelection: () => void;
  
  moveSelectedUnits: (target: Position) => void;
  buildBuilding: (type: BuildingType, position: Position) => boolean;
  trainUnit: (buildingId: string, unitType: UnitType) => boolean;
  
  setBuildMode: (type: BuildingType | undefined) => void;
  togglePause: () => void;
  setGameSpeed: (speed: number) => void;
  
  moveCamera: (dx: number, dy: number) => void;
  setCamera: (x: number, y: number) => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameEngine: null,
  gameState: null,
  isGameStarted: false,
  isPaused: false,
  gameSpeed: 1,

  initGame: () => {
    const engine = new GameEngine();
    set({
      gameEngine: engine,
      gameState: { ...engine.state },
      isGameStarted: false,
      isPaused: false,
      gameSpeed: 1,
    });
  },

  startGame: () => {
    const { gameEngine } = get();
    if (!gameEngine) return;
    set({ isGameStarted: true });
  },

  update: (deltaTime: number) => {
    const { gameEngine, isGameStarted } = get();
    if (!gameEngine || !isGameStarted) return;
    
    gameEngine.update(deltaTime);
    set({ gameState: { ...gameEngine.state } });
  },

  selectUnit: (unitId: string) => {
    const { gameEngine } = get();
    if (!gameEngine) return;
    gameEngine.selectUnit(unitId);
    set({ gameState: { ...gameEngine.state } });
  },

  selectUnits: (unitIds: string[]) => {
    const { gameEngine } = get();
    if (!gameEngine) return;
    gameEngine.selectUnits(unitIds);
    set({ gameState: { ...gameEngine.state } });
  },

  selectBuilding: (buildingId: string) => {
    const { gameEngine } = get();
    if (!gameEngine) return;
    gameEngine.selectBuilding(buildingId);
    set({ gameState: { ...gameEngine.state } });
  },

  clearSelection: () => {
    const { gameEngine } = get();
    if (!gameEngine) return;
    gameEngine.clearSelection();
    set({ gameState: { ...gameEngine.state } });
  },

  moveSelectedUnits: (target: Position) => {
    const { gameEngine } = get();
    if (!gameEngine) return;
    gameEngine.moveSelectedUnits(target);
    set({ gameState: { ...gameEngine.state } });
  },

  buildBuilding: (type: BuildingType, position: Position) => {
    const { gameEngine } = get();
    if (!gameEngine) return false;
    const success = gameEngine.buildBuilding(type, position);
    if (success) {
      set({ gameState: { ...gameEngine.state } });
    }
    return success;
  },

  trainUnit: (buildingId: string, unitType: UnitType) => {
    const { gameEngine } = get();
    if (!gameEngine) return false;
    const success = gameEngine.trainUnit(buildingId, unitType);
    if (success) {
      set({ gameState: { ...gameEngine.state } });
    }
    return success;
  },

  setBuildMode: (type: BuildingType | undefined) => {
    const { gameEngine } = get();
    if (!gameEngine) return;
    gameEngine.setBuildMode(type);
    set({ gameState: { ...gameEngine.state } });
  },

  togglePause: () => {
    const { gameEngine } = get();
    if (!gameEngine) return;
    gameEngine.togglePause();
    set({ 
      gameState: { ...gameEngine.state },
      isPaused: gameEngine.state.isPaused,
    });
  },

  setGameSpeed: (speed: number) => {
    const { gameEngine } = get();
    if (!gameEngine) return;
    gameEngine.setGameSpeed(speed);
    set({ 
      gameState: { ...gameEngine.state },
      gameSpeed: gameEngine.state.gameSpeed,
    });
  },

  moveCamera: (dx: number, dy: number) => {
    const { gameEngine } = get();
    if (!gameEngine) return;
    gameEngine.moveCamera(dx, dy);
    set({ gameState: { ...gameEngine.state } });
  },

  setCamera: (x: number, y: number) => {
    const { gameEngine } = get();
    if (!gameEngine) return;
    gameEngine.setCamera(x, y);
    set({ gameState: { ...gameEngine.state } });
  },
}));

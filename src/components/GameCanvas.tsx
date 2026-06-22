import { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '../store/useGameStore';
import { TERRAIN_COLORS, FACTION_COLORS, BUILDING_CONFIGS, UNIT_CONFIGS, MAP_WIDTH, MAP_HEIGHT } from '../game/constants';
import type { Position, BuildingType } from '../game/types';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);
  const mousePosRef = useRef<Position>({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<Position | null>(null);
  const selectionBoxRef = useRef<{ start: Position; end: Position } | null>(null);

  const { gameState, update, selectUnit, selectUnits, selectBuilding, clearSelection, moveSelectedUnits, buildBuilding, setBuildMode } = useGameStore();

  const getBuildingIcon = (type: BuildingType): string => {
    switch (type) {
      case 'base': return '🏰';
      case 'barracks': return '⚔️';
      case 'tower': return '🗼';
      case 'wall': return '🧱';
      default: return '🏠';
    }
  };

  const getUnitIcon = (type: string): string => {
    switch (type) {
      case 'worker': return '👷';
      case 'infantry': return '🗡️';
      case 'archer': return '🏹';
      case 'cavalry': return '🐴';
      default: return '👤';
    }
  };

  const render = useCallback((ctx: CanvasRenderingContext2D) => {
    if (!gameState) return;

    const { map, buildings, units, cameraX, cameraY, tileSize, selectedUnitIds, selectedBuildingId, buildMode } = gameState;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const startTileX = Math.max(0, Math.floor(cameraX));
    const startTileY = Math.max(0, Math.floor(cameraY));
    const endTileX = Math.min(MAP_WIDTH, Math.ceil(cameraX + CANVAS_WIDTH / tileSize) + 1);
    const endTileY = Math.min(MAP_HEIGHT, Math.ceil(cameraY + CANVAS_HEIGHT / tileSize) + 1);

    for (let y = startTileY; y < endTileY; y++) {
      for (let x = startTileX; x < endTileX; x++) {
        if (!map[y] || !map[y][x]) continue;
        
        const tile = map[y][x];
        const screenX = (x - cameraX) * tileSize;
        const screenY = (y - cameraY) * tileSize;

        ctx.fillStyle = TERRAIN_COLORS[tile.terrain] || '#4ade80';
        ctx.fillRect(screenX, screenY, tileSize, tileSize);

        if (tile.terrain === 'gold_mine') {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(screenX + tileSize / 2, screenY + tileSize / 2, tileSize * 0.3, 0, Math.PI * 2);
          ctx.fill();
        }

        if (tile.terrain === 'forest') {
          ctx.fillStyle = '#14532d';
          ctx.fillRect(screenX + 2, screenY + 2, tileSize - 4, tileSize - 4);
        }

        if (!tile.visible.player && tile.explored.player) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
          ctx.fillRect(screenX, screenY, tileSize, tileSize);
        } else if (!tile.explored.player) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
          ctx.fillRect(screenX, screenY, tileSize, tileSize);
        }

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.strokeRect(screenX, screenY, tileSize, tileSize);
      }
    }

    for (const building of buildings) {
      if (building.hp <= 0) continue;
      
      const config = BUILDING_CONFIGS[building.type];
      const screenX = (building.position.x - cameraX) * tileSize;
      const screenY = (building.position.y - cameraY) * tileSize;
      const width = config.size.width * tileSize;
      const height = config.size.height * tileSize;

      const tileX = Math.floor(building.position.x);
      const tileY = Math.floor(building.position.y);
      if (!map[tileY]?.[tileX]?.visible.player && building.faction === 'enemy') {
        continue;
      }

      const colors = FACTION_COLORS[building.faction];
      
      if (!building.isComplete) {
        ctx.globalAlpha = 0.6;
      }

      ctx.fillStyle = colors.primary;
      ctx.fillRect(screenX + 2, screenY + 2, width - 4, height - 4);

      ctx.strokeStyle = colors.secondary;
      ctx.lineWidth = 2;
      ctx.strokeRect(screenX + 2, screenY + 2, width - 4, height - 4);

      ctx.fillStyle = colors.secondary;
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const icon = getBuildingIcon(building.type);
      ctx.fillText(icon, screenX + width / 2, screenY + height / 2);

      if (!building.isComplete) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#374151';
        ctx.fillRect(screenX + 4, screenY + height - 8, width - 8, 4);
        ctx.fillStyle = colors.primary;
        ctx.fillRect(screenX + 4, screenY + height - 8, (width - 8) * building.buildProgress, 4);
      }

      if (building.hp < building.maxHp) {
        ctx.fillStyle = '#374151';
        ctx.fillRect(screenX + 4, screenY - 6, width - 8, 4);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(screenX + 4, screenY - 6, (width - 8) * (building.hp / building.maxHp), 4);
      }

      if (building.trainQueue.length > 0 && building.isComplete) {
        const unitConfig = UNIT_CONFIGS[building.trainQueue[0]];
        const trainProgress = building.trainProgress / unitConfig.trainTime;
        
        ctx.fillStyle = '#374151';
        ctx.fillRect(screenX + 4, screenY + height + 2, width - 8, 3);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(screenX + 4, screenY + height + 2, (width - 8) * trainProgress, 3);
      }

      if (selectedBuildingId === building.id) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.strokeRect(screenX - 1, screenY - 1, width + 2, height + 2);
      }

      ctx.globalAlpha = 1;
    }

    for (const unit of units) {
      if (unit.hp <= 0) continue;

      const screenX = (unit.position.x - cameraX) * tileSize;
      const screenY = (unit.position.y - cameraY) * tileSize;

      const tileX = Math.floor(unit.position.x);
      const tileY = Math.floor(unit.position.y);
      if (!map[tileY]?.[tileX]?.visible.player && unit.faction === 'enemy') {
        continue;
      }

      const colors = FACTION_COLORS[unit.faction];
      const unitSize = tileSize * 0.7;

      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.arc(screenX + tileSize / 2, screenY + tileSize / 2, unitSize / 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = colors.secondary;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = colors.secondary;
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const icon = getUnitIcon(unit.type);
      ctx.fillText(icon, screenX + tileSize / 2, screenY + tileSize / 2);

      if (unit.hp < unit.maxHp) {
        const barWidth = unitSize;
        const barHeight = 3;
        ctx.fillStyle = '#374151';
        ctx.fillRect(
          screenX + tileSize / 2 - barWidth / 2,
          screenY - 4,
          barWidth,
          barHeight
        );
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(
          screenX + tileSize / 2 - barWidth / 2,
          screenY - 4,
          barWidth * (unit.hp / unit.maxHp),
          barHeight
        );
      }

      if (unit.carryingResource) {
        ctx.fillStyle = unit.carryingResource.type === 'gold' ? '#fbbf24' : '#84cc16';
        ctx.beginPath();
        ctx.arc(screenX + tileSize - 4, screenY + 4, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (selectedUnitIds.includes(unit.id)) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(screenX + tileSize / 2, screenY + tileSize / 2, unitSize / 2 + 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (buildMode) {
      const mouseTileX = Math.floor(cameraX + mousePosRef.current.x / tileSize);
      const mouseTileY = Math.floor(cameraY + mousePosRef.current.y / tileSize);
      const config = BUILDING_CONFIGS[buildMode];
      const screenX = (mouseTileX - cameraX) * tileSize;
      const screenY = (mouseTileY - cameraY) * tileSize;
      const width = config.size.width * tileSize;
      const height = config.size.height * tileSize;

      let canBuild = true;
      for (let dy = 0; dy < config.size.height; dy++) {
        for (let dx = 0; dx < config.size.width; dx++) {
          const tx = mouseTileX + dx;
          const ty = mouseTileY + dy;
          if (!map[ty]?.[tx]) {
            canBuild = false;
            break;
          }
          const tile = map[ty][tx];
          if (tile.buildingId || tile.terrain === 'water' || tile.terrain === 'gold_mine') {
            canBuild = false;
            break;
          }
        }
        if (!canBuild) break;
      }

      ctx.globalAlpha = 0.6;
      ctx.fillStyle = canBuild ? '#22c55e' : '#ef4444';
      ctx.fillRect(screenX, screenY, width, height);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = canBuild ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(screenX, screenY, width, height);
      ctx.setLineDash([]);
    }

    if (selectionBoxRef.current) {
      const { start, end } = selectionBoxRef.current;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(
        Math.min(start.x, end.x),
        Math.min(start.y, end.y),
        Math.abs(end.x - start.x),
        Math.abs(end.y - start.y)
      );
      ctx.fillStyle = 'rgba(251, 191, 36, 0.1)';
      ctx.fillRect(
        Math.min(start.x, end.x),
        Math.min(start.y, end.y),
        Math.abs(end.x - start.x),
        Math.abs(end.y - start.y)
      );
      ctx.setLineDash([]);
    }

    if (gameState.gameOver) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      ctx.fillStyle = gameState.winner === 'player' ? '#22c55e' : '#ef4444';
      ctx.font = 'bold 48px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        gameState.winner === 'player' ? '胜利！' : '失败...',
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2 - 30
      );

      ctx.fillStyle = '#fff';
      ctx.font = '20px monospace';
      ctx.fillText(
        '按 R 键重新开始',
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2 + 30
      );
    }
  }, [gameState]);

  const gameLoop = useCallback((timestamp: number) => {
    if (!canvasRef.current) return;
    
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    if (!lastTimeRef.current) {
      lastTimeRef.current = timestamp;
    }

    const deltaTime = (timestamp - lastTimeRef.current) / 1000;
    lastTimeRef.current = timestamp;

    update(Math.min(deltaTime, 0.1));
    render(ctx);

    animationFrameRef.current = requestAnimationFrame(gameLoop);
  }, [update, render]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    mousePosRef.current = { x, y };

    if (isDraggingRef.current && dragStartRef.current) {
      selectionBoxRef.current = {
        start: dragStartRef.current,
        end: { x, y },
      };
    }
  }, [gameState]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (e.button === 0) {
      if (gameState.buildMode) {
        const tileX = Math.floor(gameState.cameraX + x / gameState.tileSize);
        const tileY = Math.floor(gameState.cameraY + y / gameState.tileSize);
        const success = buildBuilding(gameState.buildMode, { x: tileX, y: tileY });
        if (!success) {
          setBuildMode(undefined);
        }
        return;
      }

      isDraggingRef.current = true;
      dragStartRef.current = { x, y };
      selectionBoxRef.current = null;
    }
  }, [gameState, buildBuilding, setBuildMode]);

  const handleMouseUp = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (e.button === 0) {
      if (isDraggingRef.current && selectionBoxRef.current) {
        const { start, end } = selectionBoxRef.current;
        const minX = Math.min(start.x, end.x);
        const maxX = Math.max(start.x, end.x);
        const minY = Math.min(start.y, end.y);
        const maxY = Math.max(start.y, end.y);

        const boxWidth = Math.abs(end.x - start.x);
        const boxHeight = Math.abs(end.y - start.y);

        if (boxWidth < 5 && boxHeight < 5) {
          const worldX = gameState.cameraX + x / gameState.tileSize;
          const worldY = gameState.cameraY + y / gameState.tileSize;

          const { gameEngine } = useGameStore.getState();
          if (gameEngine) {
            const unit = gameEngine.findUnitAtPosition({ x: worldX, y: worldY }, 'player');
            if (unit) {
              selectUnit(unit.id);
            } else {
              const building = gameEngine.findBuildingAtPosition({ x: worldX, y: worldY });
              if (building && building.faction === 'player') {
                selectBuilding(building.id);
              } else {
                clearSelection();
              }
            }
          }
        } else {
          const selected: string[] = [];
          for (const unit of gameState.units) {
            if (unit.faction !== 'player' || unit.hp <= 0) continue;

            const screenX = (unit.position.x - gameState.cameraX) * gameState.tileSize;
            const screenY = (unit.position.y - gameState.cameraY) * gameState.tileSize;

            if (screenX >= minX && screenX <= maxX && screenY >= minY && screenY <= maxY) {
              selected.push(unit.id);
            }
          }
          if (selected.length > 0) {
            selectUnits(selected);
          } else {
            clearSelection();
          }
        }
      }

      isDraggingRef.current = false;
      dragStartRef.current = null;
      selectionBoxRef.current = null;
    } else if (e.button === 2) {
      const worldX = gameState.cameraX + x / gameState.tileSize;
      const worldY = gameState.cameraY + y / gameState.tileSize;

      const { gameEngine } = useGameStore.getState();
      if (gameEngine && gameState.selectedUnitIds.length > 0) {
        const targetBuilding = gameEngine.findBuildingAtPosition({ x: worldX, y: worldY }, 'enemy');
        if (targetBuilding) {
          for (const unitId of gameState.selectedUnitIds) {
            const unit = gameState.units.find(u => u.id === unitId);
            if (unit) {
              unit.targetBuildingId = targetBuilding.id;
              unit.targetPosition = { x: targetBuilding.position.x + 1, y: targetBuilding.position.y + 1 };
              unit.state = 'moving';
            }
          }
        } else {
          moveSelectedUnits({ x: worldX, y: worldY });
        }
      }
    }
  }, [gameState, selectUnit, selectUnits, selectBuilding, clearSelection, moveSelectedUnits]);

  const handleContextMenu = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameState) return;

      const moveSpeed = 2;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          useGameStore.getState().moveCamera(0, -moveSpeed);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          useGameStore.getState().moveCamera(0, moveSpeed);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          useGameStore.getState().moveCamera(-moveSpeed, 0);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          useGameStore.getState().moveCamera(moveSpeed, 0);
          break;
        case ' ':
          e.preventDefault();
          useGameStore.getState().togglePause();
          break;
        case 'Escape':
          useGameStore.getState().setBuildMode(undefined);
          useGameStore.getState().clearSelection();
          break;
        case 'r':
        case 'R':
          if (gameState.gameOver) {
            useGameStore.getState().initGame();
            useGameStore.getState().startGame();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameLoop]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="border-2 border-slate-700 rounded-lg shadow-2xl cursor-crosshair"
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onContextMenu={handleContextMenu}
    />
  );
}

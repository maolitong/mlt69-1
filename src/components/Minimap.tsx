import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { TERRAIN_COLORS, FACTION_COLORS, MAP_WIDTH, MAP_HEIGHT, BUILDING_CONFIGS } from '../game/constants';

const MINIMAP_WIDTH = 160;
const MINIMAP_HEIGHT = 120;

export function Minimap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { gameState, setCamera } = useGameStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { map, buildings, units, cameraX, cameraY, tileSize } = gameState;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, MINIMAP_WIDTH, MINIMAP_HEIGHT);

    const tileWidth = MINIMAP_WIDTH / MAP_WIDTH;
    const tileHeight = MINIMAP_HEIGHT / MAP_HEIGHT;

    const viewTilesX = Math.ceil(800 / tileSize);
    const viewTilesY = Math.ceil(600 / tileSize);

    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const tile = map[y][x];
        
        if (!tile.explored.player) {
          ctx.fillStyle = '#1e293b';
        } else if (!tile.visible.player) {
          ctx.fillStyle = '#334155';
        } else {
          ctx.fillStyle = TERRAIN_COLORS[tile.terrain] || '#4ade80';
        }

        ctx.fillRect(
          x * tileWidth,
          y * tileHeight,
          tileWidth + 0.5,
          tileHeight + 0.5
        );
      }
    }

    for (const building of buildings) {
      if (building.hp <= 0) continue;
      
      const tileX = Math.floor(building.position.x);
      const tileY = Math.floor(building.position.y);

      if (!map[tileY]?.[tileX]?.visible.player && building.faction === 'enemy') {
        continue;
      }

      const colors = FACTION_COLORS[building.faction];
      const config = BUILDING_CONFIGS[building.type];
      
      ctx.fillStyle = colors.primary;
      ctx.fillRect(
        building.position.x * tileWidth,
        building.position.y * tileHeight,
        config.size.width * tileWidth,
        config.size.height * tileHeight
      );
    }

    for (const unit of units) {
      if (unit.hp <= 0) continue;

      const tileX = Math.floor(unit.position.x);
      const tileY = Math.floor(unit.position.y);

      if (!map[tileY]?.[tileX]?.visible.player && unit.faction === 'enemy') {
        continue;
      }

      const colors = FACTION_COLORS[unit.faction];
      ctx.fillStyle = colors.secondary;
      ctx.beginPath();
      ctx.arc(
        unit.position.x * tileWidth,
        unit.position.y * tileHeight,
        2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      cameraX * tileWidth,
      cameraY * tileHeight,
      viewTilesX * tileWidth,
      viewTilesY * tileHeight
    );
  }, [gameState]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const tileX = (x / MINIMAP_WIDTH) * MAP_WIDTH - 10;
    const tileY = (y / MINIMAP_HEIGHT) * MAP_HEIGHT - 7.5;

    setCamera(tileX, tileY);
  };

  return (
    <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-2 shadow-xl">
      <h3 className="text-slate-400 text-xs font-bold mb-2 text-center">小地图</h3>
      <canvas
        ref={canvasRef}
        width={MINIMAP_WIDTH}
        height={MINIMAP_HEIGHT}
        className="border border-slate-600 rounded cursor-pointer"
        onClick={handleClick}
      />
      <div className="mt-2 flex justify-center gap-4 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-sm bg-teal-600"></div>
          <span className="text-slate-400">己方</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-sm bg-red-600"></div>
          <span className="text-slate-400">敌方</span>
        </div>
      </div>
    </div>
  );
}

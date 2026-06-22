import { Hammer, Castle, Sword, Shield, BrickWall } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { BUILDING_CONFIGS } from '../game/constants';
import type { BuildingType } from '../game/types';

const BUILDING_ICONS: Record<BuildingType, typeof Hammer> = {
  base: Castle,
  barracks: Sword,
  tower: Shield,
  wall: BrickWall,
};

export function BuildPanel() {
  const { gameState, setBuildMode } = useGameStore();

  if (!gameState) return null;

  const { playerResources, buildMode } = gameState;

  const buildingTypes: BuildingType[] = ['barracks', 'tower', 'wall'];

  const canAfford = (type: BuildingType): boolean => {
    const config = BUILDING_CONFIGS[type];
    return (
      playerResources.gold >= config.cost.gold &&
      playerResources.wood >= config.cost.wood
    );
  };

  const handleBuildClick = (type: BuildingType) => {
    if (!canAfford(type)) return;
    setBuildMode(buildMode === type ? undefined : type);
  };

  return (
    <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-4 w-48 shadow-xl">
      <h3 className="text-teal-400 font-bold text-sm mb-3 flex items-center gap-2">
        <Hammer className="w-4 h-4" />
        建造
      </h3>

      <div className="space-y-2">
        {buildingTypes.map((type) => {
          const config = BUILDING_CONFIGS[type];
          const Icon = BUILDING_ICONS[type];
          const affordable = canAfford(type);
          const isSelected = buildMode === type;

          return (
            <button
              key={type}
              onClick={() => handleBuildClick(type)}
              disabled={!affordable}
              className={`w-full p-2 rounded border transition-all text-left ${
                isSelected
                  ? 'bg-teal-600/30 border-teal-500'
                  : affordable
                  ? 'bg-slate-700/50 border-slate-600 hover:bg-slate-600/50 hover:border-slate-500'
                  : 'bg-slate-800/50 border-slate-700 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded flex items-center justify-center ${
                    isSelected ? 'bg-teal-600' : 'bg-slate-600'
                  }`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-white text-sm font-medium">
                    {config.name}
                  </div>
                  <div className="text-xs text-slate-400">
                    {config.hp} HP
                  </div>
                </div>
              </div>

              <div className="mt-2 flex gap-2 text-xs">
                <span className="text-yellow-400">
                  💰 {config.cost.gold}
                </span>
                <span className="text-green-400">
                  🌲 {config.cost.wood}
                </span>
              </div>

              {isSelected && (
                <div className="mt-2 text-xs text-teal-400">
                  点击地图放置
                </div>
              )}
            </button>
          );
        })}
      </div>

      {buildMode && (
        <button
          onClick={() => setBuildMode(undefined)}
          className="w-full mt-3 py-2 bg-red-600/30 hover:bg-red-600/50 text-red-400 rounded text-sm transition-colors border border-red-600/50"
        >
          取消建造
        </button>
      )}

      <div className="mt-4 pt-3 border-t border-slate-700">
        <p className="text-xs text-slate-500">
          提示：按 ESC 取消建造
        </p>
      </div>
    </div>
  );
}

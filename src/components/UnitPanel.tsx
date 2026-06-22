import { Heart, Swords, Shield, Zap, Eye } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { UNIT_CONFIGS, BUILDING_CONFIGS } from '../game/constants';
import type { UnitType } from '../game/types';

const UNIT_EMOJIS: Record<string, string> = {
  worker: '👷',
  infantry: '🗡️',
  archer: '🏹',
  cavalry: '🐴',
};

const BUILDING_EMOJIS: Record<string, string> = {
  base: '🏰',
  barracks: '⚔️',
  tower: '🗼',
  wall: '🧱',
};

export function UnitPanel() {
  const { gameState, trainUnit } = useGameStore();

  if (!gameState) return null;

  const { selectedUnitIds, selectedBuildingId, units, buildings, playerResources } = gameState;

  if (selectedBuildingId) {
    const building = buildings.find((b) => b.id === selectedBuildingId);
    if (!building || building.faction !== 'player') {
      return <EmptyPanel />;
    }

    const buildingConfig = BUILDING_CONFIGS[building.type];
    const trainableUnits = buildingConfig.canTrain || [];

    return (
      <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-4 w-56 shadow-xl">
        <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-700">
          <div className="text-3xl">{BUILDING_EMOJIS[building.type] || '🏠'}</div>
          <div>
            <h3 className="text-white font-bold">{buildingConfig.name}</h3>
            <p className="text-xs text-slate-400">
              HP: {Math.ceil(building.hp)}/{building.maxHp}
            </p>
          </div>
        </div>

        <div className="mb-3">
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 transition-all"
              style={{ width: `${(building.hp / building.maxHp) * 100}%` }}
            />
          </div>
        </div>

        {!building.isComplete && (
          <div className="mb-4">
            <p className="text-xs text-amber-400 mb-1">建造中...</p>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all"
                style={{ width: `${building.buildProgress * 100}%` }}
              />
            </div>
          </div>
        )}

        {building.isComplete && trainableUnits.length > 0 && (
          <div>
            <h4 className="text-teal-400 text-sm font-bold mb-2">训练单位</h4>
            <div className="space-y-2">
              {trainableUnits.map((unitType) => {
                const unitConfig = UNIT_CONFIGS[unitType as UnitType];
                const canAfford =
                  playerResources.gold >= unitConfig.cost.gold &&
                  playerResources.wood >= unitConfig.cost.wood &&
                  playerResources.population < playerResources.maxPopulation;

                return (
                  <button
                    key={unitType}
                    onClick={() => trainUnit(building.id, unitType as UnitType)}
                    disabled={!canAfford}
                    className={`w-full p-2 rounded border text-left transition-all ${
                      canAfford
                        ? 'bg-slate-700/50 border-slate-600 hover:bg-slate-600/50'
                        : 'bg-slate-800/50 border-slate-700 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{UNIT_EMOJIS[unitType] || '👤'}</span>
                      <div className="flex-1">
                        <div className="text-white text-sm">{unitConfig.name}</div>
                        <div className="flex gap-2 text-xs">
                          <span className="text-yellow-400">💰{unitConfig.cost.gold}</span>
                          <span className="text-green-400">🌲{unitConfig.cost.wood}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {building.trainQueue.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-700">
            <p className="text-xs text-slate-400 mb-2">
              队列 ({building.trainQueue.length})
            </p>
            <div className="flex gap-1">
              {building.trainQueue.slice(0, 5).map((unitType, idx) => (
                <div
                  key={idx}
                  className="w-8 h-8 bg-slate-700 rounded flex items-center justify-center text-lg"
                >
                  {UNIT_EMOJIS[unitType] || '👤'}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (selectedUnitIds.length === 0) {
    return <EmptyPanel />;
  }

  if (selectedUnitIds.length === 1) {
    const unit = units.find((u) => u.id === selectedUnitIds[0]);
    if (!unit || unit.faction !== 'player') {
      return <EmptyPanel />;
    }

    const unitConfig = UNIT_CONFIGS[unit.type];

    return (
      <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-4 w-56 shadow-xl">
        <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-700">
          <div className="text-3xl">{UNIT_EMOJIS[unit.type] || '👤'}</div>
          <div>
            <h3 className="text-white font-bold">{unitConfig.name}</h3>
            <p className="text-xs text-slate-400 capitalize">{unit.state}</p>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-red-400">
              <Heart className="w-4 h-4" />
              <span>生命</span>
            </div>
            <span className="text-white">
              {Math.ceil(unit.hp)}/{unit.maxHp}
            </span>
          </div>

          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 transition-all"
              style={{ width: `${(unit.hp / unit.maxHp) * 100}%` }}
            />
          </div>

          {unit.attack > 0 && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-orange-400">
                <Swords className="w-4 h-4" />
                <span>攻击</span>
              </div>
              <span className="text-white">{unit.attack}</span>
            </div>
          )}

          {unit.defense > 0 && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-blue-400">
                <Shield className="w-4 h-4" />
                <span>防御</span>
              </div>
              <span className="text-white">{unit.defense}</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-green-400">
              <Zap className="w-4 h-4" />
              <span>速度</span>
            </div>
            <span className="text-white">{unit.speed}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-purple-400">
              <Eye className="w-4 h-4" />
              <span>视野</span>
            </div>
            <span className="text-white">{unit.visionRange}</span>
          </div>
        </div>

        {unit.carryingResource && (
          <div className="mt-4 pt-3 border-t border-slate-700">
            <p className="text-xs text-slate-400">
              携带资源:{' '}
              <span className={unit.carryingResource.type === 'gold' ? 'text-yellow-400' : 'text-green-400'}>
                {unit.carryingResource.type === 'gold' ? '金币' : '木材'} {unit.carryingResource.amount}
              </span>
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-4 w-56 shadow-xl">
      <h3 className="text-white font-bold mb-3">已选中 {selectedUnitIds.length} 个单位</h3>
      <div className="space-y-1 text-sm text-slate-300">
        <p>右键点击移动或攻击</p>
        <p>点击敌人建筑进行攻击</p>
      </div>
    </div>
  );
}

function EmptyPanel() {
  return (
    <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg p-4 w-56 shadow-xl">
      <h3 className="text-slate-500 text-sm">未选中单位</h3>
      <p className="text-xs text-slate-600 mt-2">
        点击单位或建筑查看详情
      </p>
      <p className="text-xs text-slate-600 mt-1">
        拖拽框选多个单位
      </p>
    </div>
  );
}

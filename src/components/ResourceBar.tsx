import { Coins, TreePine, Users } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export function ResourceBar() {
  const { gameState, isPaused, gameSpeed, togglePause, setGameSpeed } = useGameStore();

  if (!gameState) return null;

  const { playerResources, gameTime } = gameState;

  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-lg px-6 py-3 flex items-center gap-8 shadow-xl">
      <div className="flex items-center gap-2">
        <Coins className="w-6 h-6 text-yellow-400" />
        <span className="text-yellow-400 font-bold text-lg font-mono">
          {Math.floor(playerResources.gold)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <TreePine className="w-6 h-6 text-green-400" />
        <span className="text-green-400 font-bold text-lg font-mono">
          {Math.floor(playerResources.wood)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Users className="w-6 h-6 text-blue-400" />
        <span className="text-blue-400 font-bold text-lg font-mono">
          {playerResources.population}/{playerResources.maxPopulation}
        </span>
      </div>

      <div className="h-8 w-px bg-slate-600" />

      <div className="text-slate-300 font-mono text-sm">
        时间: {formatTime(gameTime)}
      </div>

      <div className="h-8 w-px bg-slate-600" />

      <div className="flex items-center gap-2">
        <button
          onClick={togglePause}
          className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm font-mono transition-colors"
        >
          {isPaused ? '▶ 继续' : '⏸ 暂停'}
        </button>

        <div className="flex items-center gap-1">
          {[0.5, 1, 2, 3].map((speed) => (
            <button
              key={speed}
              onClick={() => setGameSpeed(speed)}
              className={`px-2 py-1 rounded text-xs font-mono transition-colors ${
                gameSpeed === speed
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

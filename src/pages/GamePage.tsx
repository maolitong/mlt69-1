import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameCanvas } from '../components/GameCanvas';
import { ResourceBar } from '../components/ResourceBar';
import { BuildPanel } from '../components/BuildPanel';
import { UnitPanel } from '../components/UnitPanel';
import { Minimap } from '../components/Minimap';
import { useGameStore } from '../store/useGameStore';
import { ArrowLeft, HelpCircle } from 'lucide-react';

export function GamePage() {
  const navigate = useNavigate();
  const { initGame, startGame, isGameStarted, gameState } = useGameStore();

  useEffect(() => {
    initGame();
    startGame();
  }, [initGame, startGame]);

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            返回主菜单
          </button>

          <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">
            极简 RTS 资源争夺
          </h1>

          <div className="w-[130px]"></div>
        </div>

        <div className="flex justify-center mb-4">
          <ResourceBar />
        </div>

        <div className="flex justify-center gap-4">
          <div className="flex flex-col gap-4">
            <BuildPanel />
          </div>

          <div className="flex flex-col gap-4">
            <GameCanvas />
            
            <div className="flex justify-center">
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 flex items-center gap-2 text-xs text-slate-400">
                <HelpCircle className="w-4 h-4" />
                <span>左键选择/建造 | 右键移动/攻击 | WASD/方向键移动视角 | 空格暂停 | ESC取消</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <UnitPanel />
            <Minimap />
          </div>
        </div>
      </div>
    </div>
  );
}

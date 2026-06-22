import { useNavigate } from 'react-router-dom';
import { Swords, Map, Settings, Play, Info } from 'lucide-react';

export function StartPage() {
  const navigate = useNavigate();

  const handleStartGame = () => {
    navigate('/game');
  };

  const handleMapEditor = () => {
    navigate('/map-editor');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 text-center mb-12">
        <div className="flex items-center justify-center gap-4 mb-4">
          <Swords className="w-16 h-16 text-teal-400" />
        </div>
        <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-cyan-400 to-emerald-400 mb-4">
          极简 RTS
        </h1>
        <p className="text-xl text-slate-400 mb-2">资源争夺</p>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          采集资源、建造基地、训练军队，摧毁敌方基地获得胜利
        </p>
      </div>

      <div className="relative z-10 flex flex-col gap-4 w-72">
        <button
          onClick={handleStartGame}
          className="group flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-teal-500/25 transition-all duration-300 hover:shadow-teal-500/40 hover:scale-105"
        >
          <Play className="w-6 h-6 group-hover:scale-110 transition-transform" />
          开始游戏
        </button>

        <button
          onClick={handleMapEditor}
          className="group flex items-center justify-center gap-3 px-8 py-3 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 font-medium rounded-xl border border-slate-600/50 hover:border-slate-500/50 transition-all duration-300 hover:scale-105"
        >
          <Map className="w-5 h-5 group-hover:scale-110 transition-transform" />
          地图编辑器
          <span className="text-xs text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full">
            占位
          </span>
        </button>
      </div>

      <div className="relative z-10 mt-12 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6 w-96">
        <h3 className="text-teal-400 font-bold mb-4 flex items-center gap-2">
          <Info className="w-5 h-5" />
          游戏说明
        </h3>
        <ul className="space-y-2 text-sm text-slate-400">
          <li className="flex items-start gap-2">
            <span className="text-teal-400">•</span>
            <span>采集金币和木材资源来发展经济</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-teal-400">•</span>
            <span>建造兵营训练步兵、弓箭手和骑兵</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-teal-400">•</span>
            <span>步兵克弓箭手，弓箭手克骑兵，骑兵克步兵</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-teal-400">•</span>
            <span>建造防御塔和城墙保护基地</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-teal-400">•</span>
            <span>摧毁敌方基地即可获胜</span>
          </li>
        </ul>
      </div>

      <div className="relative z-10 mt-8 text-xs text-slate-600">
        <Settings className="w-4 h-4 inline mr-1" />
        操作：WASD移动视角 | 左键选择 | 右键移动攻击
      </div>
    </div>
  );
}

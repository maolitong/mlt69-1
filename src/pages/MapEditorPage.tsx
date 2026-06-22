import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Map, Settings, Wrench, AlertTriangle } from 'lucide-react';

export function MapEditorPage() {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/');
  };

  const mapPresets = [
    { id: 1, name: '经典对战', size: '40x30', description: '标准对战地图，资源分布均匀' },
    { id: 2, name: '森林之战', size: '40x30', description: '更多森林资源，适合游击战术' },
    { id: 3, name: '黄金峡谷', size: '40x30', description: '中央金矿丰富，争夺激烈' },
    { id: 4, name: '岛屿争霸', size: '40x30', description: '水域分割，多线作战' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center p-8">
      <div className="w-full max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            返回主菜单
          </button>

          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">
            地图编辑器
          </h1>

          <div className="w-[130px]"></div>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-8 flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-amber-400 font-bold mb-1">功能开发中</h3>
            <p className="text-amber-200/70 text-sm">
              地图编辑器功能正在开发中，目前提供预设地图选择。完整的自定义地图编辑功能将在后续版本中推出。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          {mapPresets.map((map) => (
            <div
              key={map.id}
              className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 hover:border-teal-500/50 hover:bg-slate-700/30 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-teal-500/20 rounded-lg flex items-center justify-center group-hover:bg-teal-500/30 transition-colors">
                    <Map className="w-6 h-6 text-teal-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold">{map.name}</h3>
                    <p className="text-slate-500 text-sm">{map.size}</p>
                  </div>
                </div>
                <span className="text-xs bg-slate-700/50 text-slate-400 px-2 py-1 rounded">
                  预设
                </span>
              </div>
              <p className="text-slate-400 text-sm">{map.description}</p>
            </div>
          ))}
        </div>

        <div className="bg-slate-800/30 border border-slate-700/30 rounded-xl p-6">
          <h3 className="text-teal-400 font-bold mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            地图参数 (占位)
          </h3>
          
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-400 text-sm mb-2">地图宽度</label>
              <select
                disabled
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-slate-300 opacity-50 cursor-not-allowed"
              >
                <option>40</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-2">地图高度</label>
              <select
                disabled
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-slate-300 opacity-50 cursor-not-allowed"
              >
                <option>30</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-2">资源丰度</label>
              <select
                disabled
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-slate-300 opacity-50 cursor-not-allowed"
              >
                <option>标准</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            disabled
            className="flex items-center gap-2 px-8 py-3 bg-slate-700/30 text-slate-500 rounded-xl border border-slate-600/30 cursor-not-allowed"
          >
            <Wrench className="w-5 h-5" />
            生成地图 (开发中)
          </button>
        </div>
      </div>
    </div>
  );
}

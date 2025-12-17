import React, { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Target, Users, BarChart3, Plus, Star, Loader2, BrainCircuit } from 'lucide-react';
import { validator } from '../services/validator';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';
import { aiClient } from '../services/aiClient';

export const KPIStudio: React.FC = () => {
  const { state, dispatch } = useWorkspace();
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New KPI State
  const [newKpiName, setNewKpiName] = useState('');
  const [newKpiType, setNewKpiType] = useState<'north-star' | 'leading' | 'lagging'>('leading');
  const [newKpiFormula, setNewKpiFormula] = useState('');
  const [newKpiFrequency, setNewKpiFrequency] = useState('');
  const [newKpiSource, setNewKpiSource] = useState('');
  const [targetProcessId, setTargetProcessId] = useState('');
  const [isGeneratingKpi, setIsGeneratingKpi] = useState(false);


  const handleAddKPI = () => {
      if (!targetProcessId || !newKpiName) {
          return toast.error('Заповніть всі поля: Процес та Назва KPI.');
      }
      
      const processName = state.processes.find(p => p.id === targetProcessId)?.name || 'Unknown';

      const newKpiItem = {
          id: uuidv4(),
          name: newKpiName,
          type: newKpiType,
          formula: newKpiFormula.trim() || 'Manual',
          frequency: newKpiFrequency.trim() || 'Monthly',
          source: newKpiSource.trim() || 'Manual'
      };

      const existingSetIndex = state.kpis.findIndex(k => k.processId === targetProcessId);
      
      if (existingSetIndex !== -1) {
          // Update existing set
          const updatedItems = [...state.kpis[existingSetIndex].items, newKpiItem];
          const updatedKPISet = { ...state.kpis[existingSetIndex], items: updatedItems };
          dispatch({ type: 'ADD_KPI', payload: updatedKPISet }); // This action will upsert
      } else {
          // Create new set
          dispatch({
              type: 'ADD_KPI',
              payload: {
                  id: uuidv4(),
                  processId: targetProcessId,
                  processName: processName,
                  items: [newKpiItem]
              }
          });
      }

      toast.success('KPI додано');
      setShowAddModal(false);
      // Reset form
      setNewKpiName('');
      setNewKpiType('leading');
      setNewKpiFormula('');
      setNewKpiFrequency('');
      setNewKpiSource('');
      setTargetProcessId('');
  };

  const handleGenerateKpis = async (processId: string) => {
      const selectedProcess = state.processes.find(p => p.id === processId);
      if (!selectedProcess) return toast.error('Оберіть процес для генерації KPI.');

      setIsGeneratingKpi(true);
      toast.info(`ШІ генерує KPI для процесу "${selectedProcess.name}"...`);
      try {
          const kpiSet = await aiClient.generateKpisFromProcess(selectedProcess);
          dispatch({ type: 'ADD_KPI', payload: kpiSet }); // This action will upsert
          toast.success('KPI згенеровано успішно!');
      } catch (e) {
          toast.error('Помилка генерації KPI за допомогою ШІ.');
          console.error(e);
      } finally {
          setIsGeneratingKpi(false);
      }
  };

  const handleRaciToggle = (raciId: string, roleProfileId: string, activityIndex: number, type: 'R'|'A'|'C'|'I', currentValue: boolean) => {
      dispatch({
          type: 'RACI_UPDATE_CELL',
          payload: {
              raciId,
              roleProfileId,
              activityIndex,
              type,
              value: !currentValue
          }
      });
  };

  const northStarMetrics = state.kpis.flatMap(set => set.items.filter(i => i.type === 'north-star').map(i => ({...i, processName: set.processName})));

  return (
    <div className="w-full max-w-[1600px] mx-auto space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex justify-between items-center animate-in fade-in slide-in-from-top-8 duration-700">
        <div>
            <h2 className="text-4xl font-light text-white mb-2 flex items-center gap-3 tracking-tight">
                <BarChart3 className="text-cyber-accent" size={36}/>
                Ефективність та <span className="font-bold text-cyber-accent">Відповідальність</span>
            </h2>
            <p className="text-slate-400 text-sm tracking-wide mt-2">Моніторинг метрик та зон відповідальності по всій системі.</p>
        </div>
        <button 
            onClick={() => setShowAddModal(true)} 
            className="bg-cyber-accent text-cyber-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-cyan-400 transition-colors shadow-lg hover:shadow-cyan-500/20 transform hover:-translate-y-0.5 active:translate-y-0"
        >
            <Plus size={18}/> Додати KPI
        </button>
      </div>

      {/* North Star Section */}
      {northStarMetrics.length > 0 && (
          <div className="glass-panel bg-gradient-to-r from-purple-900/20 to-transparent border border-purple-500/30 rounded-2xl p-6 shadow-lg">
              <h3 className="text-purple-400 font-bold mb-4 flex items-center gap-2 text-lg"><Star size={18} fill="currentColor"/> North Star Metrics (Головні орієнтири)</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {northStarMetrics.map(ns => (
                      <div key={ns.id} className="glass-panel p-4 rounded-lg border border-purple-500/20 hover:border-purple-400/50 transition-colors">
                          <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">{ns.processName}</div>
                          <div className="text-xl font-bold text-white">{ns.name}</div>
                          <div className="text-xs text-purple-400 font-mono mt-3 bg-purple-900/40 inline-block px-2 py-1 rounded border border-purple-900/50">{ns.formula}</div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* KPI Section */}
        <div className="space-y-4">
            <h3 className="text-lg font-medium text-white flex items-center gap-2 border-b border-white/5 pb-2">
                <Target size={18} className="text-emerald-400"/> Всі KPI за процесами
            </h3>
            {state.kpis.length === 0 && <p className="text-slate-500 italic p-6 text-center border-2 border-dashed border-white/5 rounded-xl">KPI ще немає.</p>}
            
            {state.kpis.map((set) => (
                <div key={set.id} className="glass-panel rounded-xl overflow-hidden shadow-md hover:border-emerald-500/30 transition-colors">
                    <div className="bg-cyber-900/50 p-3 border-b border-cyber-700 flex justify-between items-center">
                        <h4 className="font-bold text-sm text-white">{set.processName}</h4>
                        <button 
                            onClick={() => handleGenerateKpis(set.processId)} 
                            disabled={isGeneratingKpi}
                            className="text-xs text-emerald-400 hover:text-white flex items-center gap-1.5 transition-colors bg-emerald-950/20 hover:bg-emerald-950/30 px-3 py-1 rounded-full border border-emerald-900/20 font-medium disabled:opacity-50"
                        >
                            {isGeneratingKpi ? <Loader2 size={10} className="animate-spin"/> : <BrainCircuit size={10}/>} AI Gen
                        </button>
                    </div>
                    <div className="p-4 space-y-3">
                        {set.items.map((kpi) => (
                            <div key={kpi.id} className="flex flex-col gap-1 border-b border-cyber-700/50 pb-2 last:border-0 hover:bg-cyber-800/50 rounded-md -mx-2 px-2 transition-colors">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium text-slate-200">{kpi.name}</span>
                                    <span className={`text-[10px] uppercase font-bold px-1.5 rounded border ${
                                        kpi.type === 'north-star' ? 'border-purple-500 text-purple-400 bg-purple-950/20' :
                                        kpi.type === 'leading' ? 'border-emerald-500 text-emerald-400 bg-emerald-950/20' :
                                        'border-amber-500 text-amber-400 bg-amber-950/20'
                                    }`}>{kpi.type}</span>
                                </div>
                                <div className="flex justify-between text-xs text-slate-500 font-mono">
                                    <span>ƒ: {kpi.formula}</span>
                                    <span>{kpi.frequency}</span>
                                    <span>{kpi.source}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>

        {/* RACI Section */}
        <div className="space-y-4">
            <h3 className="text-lg font-medium text-white flex items-center gap-2 border-b border-white/5 pb-2">
                <Users size={18} className="text-indigo-400"/> Моделі RACI (Click to Edit)
            </h3>
             {state.racis.length === 0 && <p className="text-slate-500 italic p-6 text-center border-2 border-dashed border-white/5 rounded-xl">RACI порожньо.</p>}
             {state.racis.map((raci) => {
                 const process = state.processes.find(p => p.id === raci.processId);
                 const processName = process?.name || 'Unknown Process';
                 return (
                    <div key={raci.id} className="glass-panel rounded-xl overflow-hidden shadow-md hover:border-indigo-500/30 transition-colors">
                        <div className="bg-cyber-900/50 p-3 border-b border-cyber-700">
                             <h4 className="font-bold text-sm text-white">{processName}</h4>
                        </div>
                        <div className="p-4 overflow-x-auto">
                            <table className="w-full text-xs text-left min-w-[300px]">
                                <thead className="text-slate-500 bg-cyber-900">
                                    <tr>
                                        <th className="p-2 border-r border-cyber-700 w-1/3">Дія</th>
                                        <th className="p-2 border-r border-cyber-700 w-1/3">Роль</th>
                                        <th className="p-2 text-center w-8 cursor-help" title="Responsible">R</th>
                                        <th className="p-2 text-center w-8 cursor-help" title="Accountable">A</th>
                                        <th className="p-2 text-center w-8 cursor-help" title="Consulted">C</th>
                                        <th className="p-2 text-center w-8 cursor-help" title="Informed">I</th>
                                    </tr>
                                </thead>
                                <tbody className="text-slate-300">
                                    {raci.matrix.map((row, idx) => {
                                        const role = state.roleProfiles.find(rp => rp.id === row.roleProfileId);
                                        return (
                                            <tr key={idx} className="border-b border-cyber-700/50 last:border-0 hover:bg-cyber-800/50 transition-colors">
                                                <td className="p-2">{row.activity}</td>
                                                <td className="p-2 text-slate-400">{role?.name || 'Unknown Role'}</td>
                                                <td className="p-2 text-center cursor-pointer hover:bg-emerald-900/30" onClick={() => handleRaciToggle(raci.id, row.roleProfileId, idx, 'R', row.responsible)}>{row.responsible ? '●' : ''}</td>
                                                <td className="p-2 text-center font-bold text-red-400 cursor-pointer hover:bg-red-900/30" onClick={() => handleRaciToggle(raci.id, row.roleProfileId, idx, 'A', row.accountable)}>{row.accountable ? '●' : ''}</td>
                                                <td className="p-2 text-center cursor-pointer hover:bg-amber-900/30" onClick={() => handleRaciToggle(raci.id, row.roleProfileId, idx, 'C', row.consulted)}>{row.consulted ? '●' : ''}</td>
                                                <td className="p-2 text-center cursor-pointer hover:bg-blue-900/30" onClick={() => handleRaciToggle(raci.id, row.roleProfileId, idx, 'I', row.informed)}>{row.informed ? '●' : ''}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                 );
             })}
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
          <div className="fixed inset-0 bg-cyber-950/80 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
              <div className="glass-panel rounded-xl p-6 w-full max-w-md shadow-2xl border-cyber-accent/30 animate-in zoom-in-95 duration-300">
                  <h3 className="text-white font-bold text-lg mb-4">Додати KPI Вручну</h3>
                  <div className="space-y-4">
                      <div>
                        <label className="text-xs uppercase text-slate-500 block mb-1">Процес</label>
                        <select className="w-full bg-cyber-900 border border-white/10 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" value={targetProcessId} onChange={e => setTargetProcessId(e.target.value)}>
                            <option value="">Оберіть процес...</option>
                            {state.processes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs uppercase text-slate-500 block mb-1">Назва KPI</label>
                        <input className="w-full bg-cyber-900 border border-white/10 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" placeholder="Назва показника..." value={newKpiName} onChange={e => setNewKpiName(e.target.value)}/>
                      </div>
                      <div>
                        <label className="text-xs uppercase text-slate-500 block mb-1">Тип KPI</label>
                        <select className="w-full bg-cyber-900 border border-white/10 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" value={newKpiType} onChange={e => setNewKpiType(e.target.value as 'north-star' | 'leading' | 'lagging')}>
                            <option value="leading">Leading (Випереджаючий)</option>
                            <option value="lagging">Lagging (Запізнюючий)</option>
                            <option value="north-star">North Star (Головний)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs uppercase text-slate-500 block mb-1">Формула</label>
                        <input className="w-full bg-cyber-900 border border-white/10 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" placeholder="f(x) = ..." value={newKpiFormula} onChange={e => setNewKpiFormula(e.target.value)}/>
                      </div>
                      <div>
                        <label className="text-xs uppercase text-slate-500 block mb-1">Частота</label>
                        <input className="w-full bg-cyber-900 border border-white/10 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" placeholder="e.g., Daily, Weekly, Monthly" value={newKpiFrequency} onChange={e => setNewKpiFrequency(e.target.value)}/>
                      </div>
                      <div>
                        <label className="text-xs uppercase text-slate-500 block mb-1">Джерело</label>
                        <input className="w-full bg-cyber-900 border border-white/10 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" placeholder="e.g., CRM, Google Analytics" value={newKpiSource} onChange={e => setNewKpiSource(e.target.value)}/>
                      </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-6">
                      <button onClick={() => setShowAddModal(false)} className="bg-cyber-700 hover:bg-cyber-600 text-white px-4 py-2 rounded-lg font-bold transition-colors">Скасувати</button>
                      <button onClick={handleAddKPI} className="bg-cyber-accent text-cyber-900 px-4 py-2 rounded-lg font-bold hover:bg-cyan-400 transition-colors">Зберегти</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
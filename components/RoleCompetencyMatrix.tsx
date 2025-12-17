import React, { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { RoleProfile } from '../types';
import { Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
    role: RoleProfile;
}

export const RoleCompetencyMatrix: React.FC<Props> = ({ role }) => {
    const { state, dispatch } = useWorkspace();
    const [selectedCompId, setSelectedCompId] = useState('');
    const [selectedLevel, setSelectedLevel] = useState<number>(3);

    const requirements = state.roleCompetencyRequirements.filter(r => r.roleId === role.id);

    const handleAdd = () => {
        if (!selectedCompId) return;
        dispatch({
            type: 'ROLE_REQ_SET_LEVEL',
            payload: {
                roleId: role.id,
                competencyId: selectedCompId,
                requiredLevel: selectedLevel as 1|2|3|4|5
            }
        });
        setSelectedCompId('');
        toast.success('Вимогу додано');
    };

    const handleRemove = (compId: string) => {
        dispatch({
            type: 'ROLE_REQ_REMOVE',
            payload: { roleId: role.id, competencyId: compId }
        });
    };

    const availableCompetencies = state.competencies.filter(c => !requirements.some(r => r.competencyId === c.id));

    return (
        <div className="space-y-6">
            <div className="bg-cyber-900 border border-cyber-700 rounded-lg p-4">
                <h4 className="text-sm font-bold text-slate-300 uppercase mb-4">Вимоги до компетенцій</h4>
                
                {/* Add New */}
                <div className="flex gap-2 mb-6">
                    <select 
                        className="flex-1 bg-cyber-800 border border-cyber-700 rounded px-2 text-sm text-white"
                        value={selectedCompId}
                        onChange={e => setSelectedCompId(e.target.value)}
                    >
                        <option value="">Оберіть компетенцію...</option>
                        {availableCompetencies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <select 
                        className="w-24 bg-cyber-800 border border-cyber-700 rounded px-2 text-sm text-white"
                        value={selectedLevel}
                        onChange={e => setSelectedLevel(Number(e.target.value))}
                    >
                        {[1,2,3,4,5].map(l => <option key={l} value={l}>Lvl {l}</option>)}
                    </select>
                    <button 
                        onClick={handleAdd}
                        disabled={!selectedCompId}
                        className="bg-cyber-accent text-cyber-900 px-3 py-1 rounded font-bold hover:bg-cyan-400 disabled:opacity-50"
                    >
                        <Plus size={16}/>
                    </button>
                </div>

                {/* List */}
                <div className="space-y-2">
                    {requirements.map(req => {
                        const comp = state.competencies.find(c => c.id === req.competencyId);
                        if (!comp) return null;
                        return (
                            <div key={req.id} className="flex justify-between items-center bg-cyber-800 p-2 rounded border border-cyber-700">
                                <div>
                                    <div className="font-bold text-white text-sm">{comp.name}</div>
                                    <div className="text-[10px] text-slate-500">{comp.category}</div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex gap-1">
                                        {[1,2,3,4,5].map(l => (
                                            <div 
                                                key={l} 
                                                className={`w-2 h-4 rounded-sm ${l <= req.requiredLevel ? 'bg-emerald-500' : 'bg-cyber-700'}`}
                                            />
                                        ))}
                                    </div>
                                    <span className="text-xs font-mono text-emerald-400 w-8">L{req.requiredLevel}</span>
                                    <button onClick={() => handleRemove(req.competencyId)} className="text-slate-600 hover:text-red-400">
                                        <Trash2 size={14}/>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                    {requirements.length === 0 && <p className="text-slate-500 text-xs italic text-center">Вимог ще немає.</p>}
                </div>
            </div>
        </div>
    );
};
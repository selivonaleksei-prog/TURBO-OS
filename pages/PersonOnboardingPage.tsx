import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import { generateOnboardingFromRole } from '../services/peopleUtils';
import { CheckSquare, ArrowLeft, RefreshCw, Plus, Trash2, Users } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';

export const PersonOnboardingPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { state, dispatch } = useWorkspace();
    const person = state.people.find(p => p.id === id);

    const [selectedRoleId, setSelectedRoleId] = useState('');
    const [newItemTitle, setNewItemTitle] = useState('');

    if (!person) return null;

    const personOnboardings = state.onboardings.filter(o => o.personId === person.id);

    const handleGenerate = () => {
        if (!selectedRoleId) return toast.error('Обери роль для генерації');
        const role = state.roleProfiles.find(r => r.id === selectedRoleId);
        if (!role) return;

        // Check if a checklist for this role already exists for this person
        if (personOnboardings.some(onb => onb.roleProfileId === selectedRoleId)) {
            if (!confirm(`Чекліст для ролі "${role.name}" вже існує. Хочеш створити новий (старий буде видалено)?`)) {
                return;
            } else {
                // Delete existing one before creating a new one
                const existingOnboarding = personOnboardings.find(onb => onb.roleProfileId === selectedRoleId);
                if (existingOnboarding) {
                    dispatch({ type: 'ONBOARDING_DELETE', payload: existingOnboarding.id });
                }
            }
        }

        const checklist = generateOnboardingFromRole(role, person.id);
        dispatch({ type: 'ONBOARDING_CREATE', payload: checklist });
        toast.success(`Чекліст для ролі "${role.name}" згенеровано!`);
        setSelectedRoleId('');
    };

    const handleToggleItem = (onboardingId: string, itemId: string, currentDone: boolean) => {
        dispatch({
            type: 'ONBOARDING_UPDATE_ITEM',
            payload: { onboardingId, itemId, done: !currentDone }
        });
        toast.info(currentDone ? 'Пункт відмічено як не виконаний.' : 'Пункт виконано!');
    };

    const handleAddItem = (onboardingId: string) => {
        if (!newItemTitle.trim()) return;
        dispatch({
            type: 'ONBOARDING_ADD_ITEM',
            payload: {
                onboardingId,
                item: { id: uuidv4(), title: newItemTitle, done: false, source: 'custom' }
            }
        });
        setNewItemTitle('');
        toast.success('Новий пункт додано!');
    };

    const handleDeleteOnboarding = (oid: string) => {
        if(confirm('Видалити цей чекліст?')) {
            dispatch({ type: 'ONBOARDING_DELETE', payload: oid });
            toast.info('Чекліст видалено.');
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center gap-4 border-b border-cyber-700 pb-4 animate-in fade-in slide-in-from-top-8 duration-700">
                 <button onClick={() => navigate(`/people/${person.id}`)} className="text-slate-400 hover:text-white"><ArrowLeft size={24} /></button>
                 <div>
                     <h1 className="text-2xl font-light text-white flex items-center gap-2">
                         <Users className="text-cyber-accent"/> Онбординг: <span className="font-bold">{person.fullName}</span>
                     </h1>
                     <p className="text-slate-400 text-sm pl-8">Контрольні списки для швидкої адаптації до ролей.</p>
                 </div>
            </div>

            {/* Generator */}
            <div className="glass-panel rounded-xl p-5 flex flex-col md:flex-row gap-4 items-center shadow-lg">
                <div className="flex-1 w-full">
                    <label className="text-xs uppercase text-slate-500 mb-1 block">Згенерувати з профілю ролі</label>
                    <select 
                        className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent"
                        value={selectedRoleId}
                        onChange={e => setSelectedRoleId(e.target.value)}
                    >
                        <option value="">Оберіть роль...</option>
                        {/* Only show roles person actually has */}
                        {person.roleProfileIds.map(rid => {
                            const role = state.roleProfiles.find(r => r.id === rid);
                            return role ? <option key={rid} value={rid}>{role.name}</option> : null;
                        })}
                    </select>
                </div>
                <button 
                    onClick={handleGenerate}
                    disabled={!selectedRoleId}
                    className="bg-cyber-accent text-cyber-900 px-6 py-3 rounded-xl font-bold hover:bg-cyan-400 transition-colors flex items-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
                >
                    <RefreshCw size={18}/> Згенерувати
                </button>
            </div>

            {/* Checklists */}
            <div className="space-y-6">
                {personOnboardings.map(onb => {
                    const role = state.roleProfiles.find(r => r.id === onb.roleProfileId);
                    const doneCount = onb.items.filter(i => i.done).length;
                    const progress = Math.round((doneCount / (onb.items.length || 1)) * 100) || 0; // Avoid division by zero

                    return (
                        <div key={onb.id} className="glass-panel rounded-xl overflow-hidden shadow-lg hover:border-blue-500/30 transition-colors">
                            <div className="bg-cyber-900/50 p-4 border-b border-cyber-700 flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-white text-lg">{role?.name || 'Unknown Role'} Checklist</h3>
                                    <div className="w-48 h-2 bg-cyber-900 rounded-full mt-2 overflow-hidden">
                                        <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
                                    </div>
                                    <span className="text-xs text-slate-400 mt-1 block">{progress}% Виконано</span>
                                </div>
                                <button onClick={() => handleDeleteOnboarding(onb.id)} className="text-slate-500 hover:text-red-400 p-2 rounded-lg hover:bg-red-900/20 transition-colors">
                                    <Trash2 size={18}/>
                                </button>
                            </div>
                            <div className="p-4 space-y-2">
                                {onb.items.map(item => (
                                    <div key={item.id} className="flex items-start gap-3 p-2 hover:bg-cyber-800/50 rounded cursor-pointer transition-colors" onClick={() => handleToggleItem(onb.id, item.id, item.done)}>
                                        <div className={`mt-1 w-4 h-4 border rounded flex items-center justify-center transition-all ${item.done ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500 bg-cyber-900'}`}>
                                            {item.done && <CheckSquare size={12} className="text-white" />}
                                        </div>
                                        <span className={`text-sm ${item.done ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{item.title}</span>
                                        {item.source === 'roleProfile' && <span className="text-[10px] bg-cyber-900 border border-cyber-700 text-slate-500 px-1 rounded ml-auto shrink-0">AUTO</span>}
                                    </div>
                                ))}
                                {/* Add Item Inline */}
                                <div className="flex gap-2 mt-4 pt-2 border-t border-cyber-700/50">
                                    <input 
                                        type="text" 
                                        placeholder="Додати свій пункт..." 
                                        className="bg-transparent border-b border-cyber-700 text-sm text-white w-full focus:outline-none focus:border-cyber-accent"
                                        value={newItemTitle}
                                        onChange={e => setNewItemTitle(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleAddItem(onb.id)}
                                    />
                                    <button onClick={() => handleAddItem(onb.id)} className="text-cyber-accent hover:text-white p-2 rounded-lg hover:bg-cyber-900/20 transition-colors"><Plus size={18}/></button>
                                </div>
                            </div>
                        </div>
                    );
                })}
                {personOnboardings.length === 0 && (
                    <div className="text-center text-slate-500 py-10 p-4 border-2 border-dashed border-white/5 rounded-xl">
                        Немає активних чеклістів. Згенеруйте один зверху.
                    </div>
                )}
            </div>
        </div>
    );
};
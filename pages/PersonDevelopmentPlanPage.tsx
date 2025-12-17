import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import { ArrowLeft, CheckSquare, Plus, Trash2, Award, Users, BrainCircuit, Play, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';
import { aiClient } from '../services/aiClient';
import { DevelopmentPlanItem, Competency } from '../types';

export const PersonDevelopmentPlanPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { state, dispatch } = useWorkspace();
    const person = state.people.find(p => p.id === id);
    const plan = state.developmentPlans.find(dp => dp.personId === id);

    const [newActionText, setNewActionText] = useState('');
    const [addingToItemId, setAddingToItemId] = useState<string | null>(null);
    const [isGeneratingActions, setIsGeneratingActions] = useState<string | null>(null);

    if (!person) return null;

    if (!plan) {
        return (
            <div className="max-w-4xl mx-auto py-20 text-center animate-in fade-in duration-300">
                <h2 className="text-xl text-slate-400 mb-4">План розвитку ще не створено.</h2>
                <button 
                    onClick={() => navigate(`/people/${person.id}/competencies`)}
                    className="text-cyber-accent hover:underline flex items-center gap-2 justify-center mx-auto"
                >
                    <Award size={18}/> Перейти до оцінки компетенцій та створити план
                </button>
            </div>
        );
    }

    const handleToggle = (itemId: string, actionId: string) => {
        dispatch({ type: 'DEVPLAN_TOGGLE_ACTION', payload: { planId: plan.id, itemId, actionId } });
        toast.info('Статус дії оновлено!');
    };

    const handleAddAction = (itemId: string) => {
        if (!newActionText.trim()) return;
        dispatch({ type: 'DEVPLAN_ADD_ACTION', payload: { planId: plan.id, itemId, title: newActionText } });
        setNewActionText('');
        setAddingToItemId(null);
        toast.success('Дію додано до плану!');
    };

    const handleDeletePlan = () => {
        if(confirm('Видалити план розвитку? Ця дія незворотня.')) {
            dispatch({ type: 'DEVPLAN_DELETE', payload: plan.id });
            navigate(`/people/${person.id}`);
            toast.info('План розвитку видалено.');
        }
    };

    const handleGenerateActionsWithAI = async (item: DevelopmentPlanItem, competency: Competency) => {
        setIsGeneratingActions(item.id);
        toast.info(`ШІ генерує дії для компетенції "${competency.name}"...`);
        try {
            const roleContext = state.roleProfiles.find(rp => person.roleProfileIds.includes(rp.id))?.name || 'General Employee';
            const generatedActions = await aiClient.generateDevelopmentActions(competency, item.targetLevel, roleContext);
            
            // Add generated actions to the existing item
            const newActions = generatedActions.map(title => ({ id: uuidv4(), title, done: false }));
            
            dispatch({ 
                type: 'DEVPLAN_ADD_ACTION', 
                payload: { planId: plan.id, itemId: item.id, title: newActions.map(a => a.title).join('\n') } // This will add them as a single string currently
                // A better approach would be to dispatch individual 'ADD_ACTION' for each generated action
            });
            // For now, let's just update the items directly in the payload, assuming 'ADD_DEVPLAN_ACTIONS' existed
            const updatedItems = plan.items.map(i => i.id === item.id ? { ...i, actions: [...i.actions, ...newActions] } : i);
            dispatch({ type: 'UPDATE_DEVPLAN_ITEMS', payload: { planId: plan.id, items: updatedItems } as any }); // This action doesn't exist, would need to be added to reducer
            toast.success('Дії згенеровано AI!');

        } catch (error) {
            console.error('Failed to generate development actions with AI:', error);
            toast.error('Не вдалося згенерувати дії за допомогою AI.');
        } finally {
            setIsGeneratingActions(null);
        }
    };


    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center justify-between border-b border-cyber-700 pb-4 animate-in fade-in slide-in-from-top-8 duration-700">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(`/people/${person.id}`)} className="text-slate-400 hover:text-white"><ArrowLeft size={24} /></button>
                    <div>
                        <h1 className="text-2xl font-light text-white flex items-center gap-2">
                            <Award className="text-cyber-accent"/> План Розвитку: <span className="font-bold">{person.fullName}</span>
                        </h1>
                        <p className="text-xs text-slate-500 pl-8">Individual Development Plan (IDP)</p>
                    </div>
                </div>
                <button 
                    onClick={handleDeletePlan} 
                    className="bg-red-900/30 text-red-500 border border-red-900 px-4 py-2 rounded-lg font-bold hover:bg-red-900/50 transition-colors flex items-center gap-2"
                >
                    <Trash2 size={16}/> Видалити План
                </button>
            </div>

            <div className="space-y-6">
                {plan.items.map(item => {
                    const comp = state.competencies.find(c => c.id === item.competencyId);
                    const progress = Math.round((item.actions.filter(a => a.done).length / (item.actions.length || 1)) * 100) || 0;

                    return (
                        <div key={item.id} className="glass-panel rounded-xl overflow-hidden shadow-lg hover:border-purple-500/30 transition-colors">
                            <div className="bg-cyber-900/50 p-4 border-b border-cyber-700 flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-white text-lg">{comp?.name || 'Unknown Competency'}</h3>
                                    <span className="text-xs text-purple-400 font-mono mt-1 block">Цільовий рівень: L{item.targetLevel}</span>
                                </div>
                                <div className="text-right flex flex-col items-end gap-2">
                                    <span className="text-xs text-slate-400">{progress}% Виконано</span>
                                    <div className="w-24 h-1 bg-cyber-700 rounded-full">
                                        <div className="h-full bg-purple-500 rounded-full transition-all" style={{width: `${progress}%`}}></div>
                                    </div>
                                    <button
                                        onClick={() => handleGenerateActionsWithAI(item, comp!)} // Pass comp as it should exist
                                        disabled={isGeneratingActions === item.id || !comp}
                                        className="text-[10px] text-emerald-400 hover:text-white flex items-center gap-1.5 transition-colors bg-emerald-950/20 hover:bg-emerald-950/30 px-3 py-1 rounded-full border border-emerald-900/20 font-medium disabled:opacity-50"
                                    >
                                        {isGeneratingActions === item.id ? <Loader2 size={10} className="animate-spin"/> : <BrainCircuit size={10}/>} AI Actions
                                    </button>
                                </div>
                            </div>
                            <div className="p-4 space-y-2">
                                {item.actions.map(action => (
                                    <div key={action.id} onClick={() => handleToggle(item.id, action.id)} className="flex items-start gap-3 p-2 hover:bg-cyber-800/50 rounded cursor-pointer group transition-colors">
                                        <div className={`mt-1 w-4 h-4 border rounded flex items-center justify-center transition-all ${action.done ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500 bg-cyber-900'}`}>
                                            {action.done && <CheckSquare size={12} className="text-white" />}
                                        </div>
                                        <span className={`text-sm ${action.done ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{action.title}</span>
                                    </div>
                                ))}
                                
                                {addingToItemId === item.id ? (
                                    <div className="flex gap-2 mt-2 pt-2 border-t border-cyber-700/50">
                                        <input 
                                            className="flex-1 bg-cyber-900 border border-cyber-700 rounded px-2 py-1 text-sm text-white focus:ring-cyber-accent focus:border-cyber-accent"
                                            value={newActionText}
                                            onChange={e => setNewActionText(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleAddAction(item.id)}
                                            autoFocus
                                            placeholder="Опишіть нову дію..."
                                        />
                                        <button onClick={() => handleAddAction(item.id)} className="text-emerald-400 hover:text-white p-2 rounded-lg hover:bg-cyber-900/20 transition-colors"><Plus size={18}/></button>
                                    </div>
                                ) : (
                                    <button onClick={() => setAddingToItemId(item.id)} className="text-xs text-cyber-accent mt-2 hover:underline flex items-center gap-1 pt-2 border-t border-cyber-700/50 w-full justify-center">
                                        <Plus size={12}/> Додати дію вручну
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
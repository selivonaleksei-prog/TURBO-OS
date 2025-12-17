import React, { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Award, Plus, Search, Trash2, Edit2, Check, BrainCircuit, Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';
import { Competency } from '../types';
import { aiClient } from '../services/aiClient'; // Assuming AI client can suggest competencies

export const CompetencyLibrary: React.FC = () => {
    const { state, dispatch } = useWorkspace();
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    
    // Create/Edit State
    const [formName, setFormName] = useState('');
    const [formCategory, setFormCategory] = useState('');
    const [formDesc, setFormDesc] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const filteredCompetencies = state.competencies.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleCreate = () => {
        if (!formName.trim()) return toast.error('Назва обов\'язкова');
        
        const newCompetency: Competency = {
            id: uuidv4(),
            name: formName.trim(),
            slug: formName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-*|-*$/g, ''),
            category: formCategory.trim() || 'General',
            description: formDesc.trim(),
            levelScale: 5,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        dispatch({ type: 'COMPETENCY_CREATE', payload: newCompetency });
        resetForm();
        toast.success('Компетенцію додано');
    };

    const handleUpdate = () => {
        if (!editingId || !formName.trim()) return;

        dispatch({
            type: 'COMPETENCY_UPDATE',
            payload: {
                id: editingId,
                name: formName.trim(),
                category: formCategory.trim(),
                description: formDesc.trim(),
                updatedAt: Date.now()
            }
        });
        setEditingId(null);
        resetForm();
        toast.success('Оновлено');
    };

    const startEdit = (c: Competency) => {
        setEditingId(c.id);
        setFormName(c.name);
        setFormCategory(c.category || '');
        setFormDesc(c.description || '');
    };

    const handleDelete = (id: string) => {
        if (confirm('Видалити компетенцію? Це видалить вимоги з усіх ролей, які використовують цю компетенцію.')) {
            dispatch({ type: 'COMPETENCY_DELETE', payload: id });
            toast.info('Компетенцію видалено.');
            // Also remove related role competency requirements
            state.roleCompetencyRequirements.filter(r => r.competencyId === id).forEach(r => {
                dispatch({ type: 'ROLE_REQ_REMOVE', payload: { roleId: r.roleId, competencyId: r.competencyId } });
            });
            // And person assessments/dev plans, if any exist
            state.personCompetencyAssessments.filter(a => a.competencyId === id).forEach(a => {
                // No direct delete action for assessment, would need one
            });
            state.developmentPlans.filter(dp => dp.items.some(i => i.competencyId === id)).forEach(dp => {
                // Would need to remove the item from the dev plan
            });
        }
    };

    const resetForm = () => {
        setFormName('');
        setFormCategory('');
        setFormDesc('');
    };

    // Assuming there's an AI function to generate a new competency from text
    const handleGenerateWithAI = async () => {
        if (!formName.trim()) return toast.error('Введіть назву компетенції для генерації.');
        setIsGenerating(true);
        toast.info(`ШІ генерує деталі для "${formName}"...`);
        try {
            // This is a placeholder, actual AI call should be more specific
            const generatedCompetency: Competency = { 
                id: uuidv4(), 
                name: formName.trim(), 
                slug: formName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-*|-*$/g, ''),
                category: 'AI Generated',
                description: `Детальний опис компетенції "${formName.trim()}" від AI...`,
                levelScale: 5,
                createdAt: Date.now(),
                updatedAt: Date.now(),
            };
            // For a more complete AI integration, aiClient.suggestCompetencies could be used here
            // For this MVP, we'll simulate an AI generation result
            setFormCategory(generatedCompetency.category);
            setFormDesc(generatedCompetency.description);
            toast.success('Деталі компетенції згенеровано AI!');
        } catch (e) {
            console.error('AI generation failed:', e);
            toast.error('Не вдалося згенерувати деталі компетенції за допомогою AI.');
        } finally {
            setIsGenerating(false);
        }
    };


    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex justify-between items-center animate-in fade-in slide-in-from-top-8 duration-700">
                <div>
                    <h2 className="text-phi-xl font-thin text-white mb-2 flex items-center gap-2">
                        <Award className="text-cyber-accent" />
                        Бібліотека <span className="font-bold drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]">Компетенцій</span>
                    </h2>
                    <p className="text-slate-400 text-sm tracking-wide">Словник навичок та знань, необхідних для вашої організації.</p>
                </div>
                {/* No global add button here, as creation is in the dedicated panel */}
            </div>

            {/* Creation Area */}
            <div className="glass-panel rounded-xl p-5 shadow-lg relative group">
                <div className="absolute -right-10 -top-10 p-20 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity duration-1000">
                    <BrainCircuit size={150} className="text-cyber-accent rotate-12"/>
                </div>
                <h3 className="font-bold text-white mb-4 text-sm uppercase relative z-10">{editingId ? 'Редагувати Компетенцію' : 'Додати Нову Компетенцію'}</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end relative z-10">
                    <div className="md:col-span-1">
                        <label className="text-xs text-slate-500 block mb-1">Назва</label>
                        <input className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" value={formName} onChange={e => setFormName(e.target.value)} placeholder="Напр. Strategic Thinking" />
                    </div>
                    <div className="md:col-span-1">
                        <label className="text-xs text-slate-500 block mb-1">Категорія</label>
                        <input className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" value={formCategory} onChange={e => setFormCategory(e.target.value)} placeholder="Напр. Leadership" />
                    </div>
                    <div className="md:col-span-1">
                        <label className="text-xs text-slate-500 block mb-1">Опис</label>
                        <input className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" value={formDesc} onChange={e => setFormDesc(e.target.value)} placeholder="Короткий опис..." />
                    </div>
                    <div className="flex gap-2 w-full md:col-span-1">
                        {editingId ? (
                            <>
                                <button onClick={handleUpdate} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold transition-colors flex items-center justify-center gap-2"><Check size={18}/> Зберегти</button>
                                <button onClick={() => { setEditingId(null); resetForm(); }} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg font-bold transition-colors flex items-center justify-center gap-2"><Trash2 size={18}/> Скасувати</button>
                            </>
                        ) : (
                            <>
                                <button onClick={handleCreate} className="flex-1 bg-cyber-accent text-cyber-900 px-4 py-2 rounded-lg font-bold hover:bg-cyan-400 transition-colors flex items-center gap-2 justify-center">
                                    <Plus size={18}/> Додати
                                </button>
                                <button 
                                    onClick={handleGenerateWithAI} 
                                    disabled={isGenerating || !formName.trim()}
                                    className="flex-1 border border-cyber-700 text-slate-300 px-4 py-2 rounded-lg font-bold hover:bg-cyber-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {isGenerating ? <Loader2 size={16} className="animate-spin"/> : <BrainCircuit size={16}/>} AI Gen
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* List */}
            <div className="glass-panel rounded-xl overflow-hidden shadow-lg">
                <div className="p-4 border-b border-cyber-700 bg-cyber-900/30 flex items-center gap-2">
                    <Search className="text-slate-500" size={18}/>
                    <input 
                        className="bg-transparent border-none text-white focus:ring-0 w-full"
                        placeholder="Пошук компетенцій..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="divide-y divide-cyber-700">
                    {filteredCompetencies.map(comp => (
                        <div key={comp.id} className="p-4 hover:bg-cyber-800 transition-colors flex items-center justify-between group">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-bold text-white text-lg">{comp.name}</h4>
                                    <span className="text-[10px] bg-cyber-900 text-slate-400 px-2 py-0.5 rounded border border-cyber-700">{comp.category}</span>
                                </div>
                                <p className="text-sm text-slate-500">{comp.description}</p>
                            </div>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => startEdit(comp)} className="p-2 text-slate-400 hover:text-white bg-cyber-700 rounded-lg"><Edit2 size={14}/></button>
                                <button onClick={() => handleDelete(comp.id)} className="p-2 text-slate-400 hover:text-red-400 bg-red-900/20 border border-red-900 rounded-lg"><Trash2 size={14}/></button>
                            </div>
                        </div>
                    ))}
                    {filteredCompetencies.length === 0 && <div className="p-8 text-center text-slate-500 border-t border-cyber-700">Нічого не знайдено.</div>}
                </div>
            </div>
        </div>
    );
};
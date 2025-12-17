import React, { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, User, AlertCircle, Clock, Users } from 'lucide-react';
import { calculateCapacity } from '../services/peopleUtils';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';

export const PeopleDirectory: React.FC = () => {
    const { state, dispatch } = useWorkspace();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    
    // Add Person Form State
    const [newFullName, setNewFullName] = useState('');
    const [newJobTitle, setNewJobTitle] = useState('');
    const [newFunctionTeam, setNewFunctionTeam] = useState('');

    const filteredPeople = state.people.filter(p => 
        p.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.functionTeam?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddPerson = () => {
        if(!newFullName.trim()) return toast.error('Ім\'я обов\'язкове');

        dispatch({
            type: 'PEOPLE_CREATE',
            payload: {
                id: uuidv4(),
                fullName: newFullName.trim(),
                status: 'onboarding',
                jobTitle: newJobTitle.trim(),
                functionTeam: newFunctionTeam.trim(),
                roleProfileIds: [],
                weeklyCapacityHours: 40,
                createdAt: Date.now(),
                updatedAt: Date.now()
            }
        });
        setShowAddModal(false);
        setNewFullName('');
        setNewJobTitle('');
        setNewFunctionTeam('');
        toast.success('Людину додано! Тепер дай їй роботу.');
    };

    return (
        <div className="w-full max-w-[1600px] mx-auto space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex justify-between items-center animate-in fade-in slide-in-from-top-8 duration-700">
                <div>
                    <h2 className="text-4xl font-light text-white mb-2 flex items-center gap-3 tracking-tight">
                        <Users className="text-cyber-accent" size={36}/>
                        Люди та <span className="font-bold text-cyber-accent">Команди</span>
                    </h2>
                    <p className="text-slate-400 text-sm tracking-wide mt-2">Твій найцінніший актив. Розподіляй ресурси мудро.</p>
                </div>
                <button 
                    onClick={() => setShowAddModal(true)}
                    className="bg-cyber-accent text-cyber-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-cyan-400 transition-colors shadow-lg hover:shadow-cyan-500/20 transform hover:-translate-y-0.5 active:translate-y-0"
                >
                    <Plus size={18} /> Додати Людину
                </button>
            </div>

            {/* Search */}
            <div className="glass-panel rounded-xl p-3 flex items-center gap-3 max-w-lg shadow-md">
                <Search size={20} className="text-slate-500 ml-2" />
                <input 
                    type="text" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Пошук по імені, посаді чи команді..."
                    className="bg-transparent border-none text-white w-full focus:ring-0 placeholder-slate-500 text-base"
                />
            </div>

            {/* Directory Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredPeople.map(person => {
                    const capacity = calculateCapacity(person, state.assignments);
                    return (
                        <div 
                            key={person.id}
                            onClick={() => navigate(`/people/${person.id}`)}
                            className="glass-panel rounded-xl p-6 cursor-pointer hover:border-cyber-accent transition-all group relative overflow-hidden shadow-md hover:shadow-lg flex flex-col h-full"
                        >
                            <div className="absolute top-0 left-0 w-1.5 h-full bg-cyber-accent/20 group-hover:bg-cyber-accent transition-colors"></div> {/* Accent bar */}
                            <div className="flex justify-between items-start mb-4 pl-4">
                                <div>
                                    <h3 className="text-xl font-bold text-white group-hover:text-cyber-accent transition-colors">{person.fullName}</h3>
                                    <p className="text-sm text-slate-400 mt-1">{person.jobTitle || 'Без посади'}</p>
                                </div>
                                <span className={`text-[10px] px-2.5 py-1 rounded-full uppercase font-bold border ${
                                    person.status === 'active' ? 'bg-emerald-900/30 text-emerald-400 border-emerald-900' :
                                    person.status === 'onboarding' ? 'bg-amber-900/30 text-amber-400 border-amber-900' :
                                    'bg-slate-800/50 text-slate-500 border-slate-700'
                                }`}>
                                    {person.status}
                                </span>
                            </div>

                            <div className="mb-6 pl-4">
                                <span className="text-xs text-slate-500 bg-cyber-900 px-3 py-1.5 rounded-lg border border-cyber-700 font-mono">
                                    {person.functionTeam || 'General'}
                                </span>
                            </div>

                            {/* Roles Chips */}
                            <div className="flex flex-wrap gap-2 mb-6 pl-4 flex-1 content-start">
                                {person.roleProfileIds.slice(0, 3).map(rid => {
                                    const role = state.roleProfiles.find(r => r.id === rid);
                                    return role ? (
                                        <span key={rid} className="text-[10px] bg-cyber-900 text-slate-300 px-2.5 py-1 rounded-full border border-cyber-700 flex items-center gap-1">
                                            <div className="w-1.5 h-1.5 rounded-full" style={{background: role.color}}></div>
                                            {role.name}
                                        </span>
                                    ) : null;
                                })}
                                {person.roleProfileIds.length > 3 && (
                                    <span className="text-[10px] text-slate-500 pl-1 self-center">+{person.roleProfileIds.length - 3}</span>
                                )}
                            </div>

                            {/* Capacity Indicator */}
                            <div className="border-t border-cyber-700 pt-4 pl-4 flex justify-between items-center text-xs mt-auto">
                                <div className="flex items-center gap-2">
                                    <Clock size={16} className={capacity.status === 'error' ? 'text-red-500' : capacity.status === 'warning' ? 'text-amber-500' : 'text-slate-500'} />
                                    <span className={capacity.status === 'error' ? 'text-red-400 font-bold' : 'text-slate-400'}>
                                        {capacity.allocatedHours} / {person.weeklyCapacityHours} год
                                    </span>
                                </div>
                                {capacity.status !== 'ok' && (
                                    <span className="flex items-center gap-1 text-red-400 font-bold">
                                        <AlertCircle size={14} /> Overload
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Add Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-cyber-950/80 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
                    <div className="glass-panel rounded-xl p-6 w-full max-w-md shadow-2xl border-cyber-accent/30 animate-in zoom-in-95 duration-300">
                        <h3 className="text-lg font-bold text-white mb-4">Новий Співробітник</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs uppercase text-slate-500 block mb-1">ПІБ</label>
                                <input className="w-full bg-cyber-900 border border-white/10 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" value={newFullName} onChange={e => setNewFullName(e.target.value)} autoFocus />
                            </div>
                            <div>
                                <label className="text-xs uppercase text-slate-500 block mb-1">Посада</label>
                                <input className="w-full bg-cyber-900 border border-white/10 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" value={newJobTitle} onChange={e => setNewJobTitle(e.target.value)} />
                            </div>
                            <div>
                                <label className="text-xs uppercase text-slate-500 block mb-1">Команда / Функція</label>
                                <input className="w-full bg-cyber-900 border border-white/10 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" value={newFunctionTeam} onChange={e => setNewFunctionTeam(e.target.value)} />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 mt-6">
                            <button onClick={() => setShowAddModal(false)} className="bg-cyber-700 hover:bg-cyber-600 text-white px-4 py-2 rounded-lg font-bold transition-colors">Скасувати</button>
                            <button onClick={handleAddPerson} className="bg-cyber-accent text-cyber-900 px-4 py-2 rounded-lg font-bold hover:bg-cyan-400 transition-colors">Створити</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import { User, Briefcase, Clock, ArrowLeft, Trash2, GraduationCap, Plus, Save, Award, Play, Users, Pencil } from 'lucide-react';
import { calculateCapacity } from '../services/peopleUtils';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

export const PersonProfilePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { state, dispatch } = useWorkspace();
    const person = state.people.find(p => p.id === id);

    // Edit State
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState('');
    const [editJobTitle, setEditJobTitle] = useState('');
    const [editFunctionTeam, setEditFunctionTeam] = useState('');
    const [editStatus, setEditStatus] = useState('');
    const [editCapacity, setEditCapacity] = useState(40);
    const [showAssignModal, setShowAssignModal] = useState(false);
    
    // Assignment Form
    const [assignProcessId, setAssignProcessId] = useState('');
    const [assignRoleId, setAssignRoleId] = useState('');
    const [assignHours, setAssignHours] = useState(0);

    if (!person) return <div className="text-center p-10 text-slate-500">Людину не знайдено 🕵️‍♂️</div>;

    const capacity = calculateCapacity(person, state.assignments);
    const personAssignments = state.assignments.filter(a => a.personId === person.id);
    const devPlan = state.developmentPlans.find(dp => dp.personId === person.id);

    // Initial load sync
    React.useEffect(() => {
        if (person) {
            setEditName(person.fullName);
            setEditJobTitle(person.jobTitle || '');
            setEditFunctionTeam(person.functionTeam || '');
            setEditStatus(person.status);
            setEditCapacity(person.weeklyCapacityHours);
        }
    }, [person]);

    const handleSaveProfile = () => {
        dispatch({
            type: 'PEOPLE_UPDATE',
            payload: {
                id: person.id,
                fullName: editName,
                jobTitle: editJobTitle,
                functionTeam: editFunctionTeam,
                status: editStatus as any,
                weeklyCapacityHours: Number(editCapacity)
            }
        });
        setIsEditing(false);
        toast.success('Профіль оновлено');
    };

    const handleDeletePerson = () => {
        if(confirm('Видалити людину та всі її призначення?')) {
            dispatch({ type: 'PEOPLE_DELETE', payload: person.id });
            navigate('/people');
            toast.info('Людину видалено.');
        }
    };

    const handleAddAssignment = () => {
        if(!assignProcessId || !assignRoleId || assignHours <= 0) return toast.error('Заповніть всі поля та години (більше 0).');
        
        dispatch({
            type: 'ASSIGNMENT_CREATE',
            payload: {
                id: uuidv4(),
                personId: person.id,
                processId: assignProcessId,
                roleProfileId: assignRoleId,
                allocationHours: Number(assignHours),
                createdAt: Date.now(),
                updatedAt: Date.now()
            }
        });
        setShowAssignModal(false);
        setAssignProcessId('');
        setAssignRoleId('');
        setAssignHours(0);
        toast.success('Призначення створено');
    };

    const handleDeleteAssignment = (assignId: string) => {
        if(confirm('Видалити призначення?')) {
            dispatch({ type: 'ASSIGNMENT_DELETE', payload: assignId });
            toast.info('Призначення видалено.');
        }
    };

    const handleRoleToggle = (roleId: string) => {
        const newRoles = person.roleProfileIds.includes(roleId)
            ? person.roleProfileIds.filter(id => id !== roleId)
            : [...person.roleProfileIds, roleId];
        
        dispatch({
            type: 'PEOPLE_UPDATE',
            payload: { id: person.id, roleProfileIds: newRoles }
        });
        toast.info('Ролі оновлено');
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Header / Nav */}
            <div className="flex items-center gap-4 border-b border-cyber-700 pb-4 animate-in fade-in slide-in-from-top-8 duration-700">
                <button onClick={() => navigate('/people')} className="text-slate-400 hover:text-white"><ArrowLeft size={24} /></button>
                <div className="flex-1">
                    <h1 className="text-2xl font-light text-white flex items-center gap-2">
                        <Users className="text-cyber-accent"/> Профіль: <span className="font-bold">{person.fullName}</span>
                    </h1>
                    <p className="text-slate-400 text-sm pl-8">{person.jobTitle} • {person.functionTeam}</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => navigate(`/people/${person.id}/competencies`)}
                        className="glass-panel text-slate-300 px-4 py-2 rounded-lg hover:bg-white/10 flex items-center gap-2 shadow-md"
                    >
                        <Award size={18} className="text-purple-400" /> Компетенції
                    </button>
                    <button 
                        onClick={() => navigate(`/people/${person.id}/onboarding`)}
                        className="glass-panel text-slate-300 px-4 py-2 rounded-lg hover:bg-white/10 flex items-center gap-2 shadow-md"
                    >
                        <GraduationCap size={18} className="text-blue-400" /> Онбординг
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Column: Summary & Capacity */}
                <div className="space-y-6">
                    {/* Summary Card */}
                    <div className="glass-panel rounded-xl p-5 shadow-lg relative group hover:border-cyber-accent/30 transition-colors">
                        <div className="flex justify-between items-center mb-4 border-b border-cyber-700 pb-2">
                            <h3 className="font-bold text-slate-200 flex items-center gap-2"><User size={18} className="text-indigo-400"/> Загальна Інформація</h3>
                            <button onClick={() => isEditing ? handleSaveProfile() : setIsEditing(true)} className="text-xs text-cyber-accent hover:underline flex items-center gap-1">
                                {isEditing ? <><Save size={14}/> Зберегти</> : <><Pencil size={14}/> Редагувати</>}
                            </button>
                        </div>
                        <div className="space-y-3 text-sm">
                            <div>
                                <label className="text-slate-500 text-xs uppercase block mb-1">ПІБ</label>
                                {isEditing ? <input className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white focus:ring-cyber-accent focus:border-cyber-accent" value={editName} onChange={e => setEditName(e.target.value)}/> : <p className="text-white font-medium">{person.fullName}</p>}
                            </div>
                            <div>
                                <label className="text-slate-500 text-xs uppercase block mb-1">Посада</label>
                                {isEditing ? <input className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white focus:ring-cyber-accent focus:border-cyber-accent" value={editJobTitle} onChange={e => setEditJobTitle(e.target.value)}/> : <p className="text-white">{person.jobTitle || 'Не вказано'}</p>}
                            </div>
                            <div>
                                <label className="text-slate-500 text-xs uppercase block mb-1">Команда / Функція</label>
                                {isEditing ? <input className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white focus:ring-cyber-accent focus:border-cyber-accent" value={editFunctionTeam} onChange={e => setEditFunctionTeam(e.target.value)}/> : <p className="text-white">{person.functionTeam || 'Не вказано'}</p>}
                            </div>
                            <div>
                                <label className="text-slate-500 text-xs uppercase block mb-1">Статус</label>
                                {isEditing ? (
                                    <select className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white focus:ring-cyber-accent focus:border-cyber-accent" value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                                        <option value="active">Active</option>
                                        <option value="onboarding">Onboarding</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                ) : (
                                    <span className={`inline-block px-2 py-0.5 rounded text-xs uppercase font-bold border ${person.status === 'active' ? 'border-emerald-900 text-emerald-400 bg-emerald-900/20' : person.status === 'onboarding' ? 'border-amber-900 text-amber-400 bg-amber-900/20' : 'border-slate-800 text-slate-500 bg-slate-800/50'}`}>
                                        {person.status}
                                    </span>
                                )}
                            </div>
                            <div>
                                <label className="text-slate-500 text-xs uppercase block mb-1">Тижнева потужність (години)</label>
                                {isEditing ? <input type="number" className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white focus:ring-cyber-accent focus:border-cyber-accent" value={editCapacity} onChange={e => setEditCapacity(Number(e.target.value))}/> : <p className="text-white">{person.weeklyCapacityHours} h</p>}
                            </div>
                        </div>
                        {isEditing && (
                             <button onClick={handleDeletePerson} className="mt-6 w-full text-red-400 text-xs flex items-center justify-center gap-2 p-2 border border-red-900/50 rounded-lg hover:bg-red-900/20">
                                <Trash2 size={14}/> Видалити Профіль
                             </button>
                        )}
                    </div>

                    {/* Development Plan Shortcut */}
                    <div 
                        className="glass-panel rounded-xl p-5 cursor-pointer hover:border-purple-500/30 transition-colors shadow-lg group" 
                        onClick={() => navigate(`/people/${person.id}/development`)}
                    >
                        <h3 className="font-bold text-slate-200 mb-2 flex items-center gap-2"><Play size={18} className="text-purple-400"/> План Розвитку</h3>
                        {devPlan ? (
                            <div className="text-xs text-slate-400">
                                <div className="mb-1">Активний план: {devPlan.items.length} областей.</div>
                                <div className="w-full bg-cyber-900 h-1.5 rounded-full mt-2 overflow-hidden">
                                    <div className="bg-purple-500 h-full" style={{ width: '40%' }}></div> {/* Placeholder for actual progress */}
                                </div>
                            </div>
                        ) : (
                            <p className="text-xs text-slate-500 italic">Немає активного плану розвитку. Створіть його через розділ "Компетенції".</p>
                        )}
                    </div>

                    {/* Capacity Visual */}
                    <div className="glass-panel rounded-xl p-5 shadow-lg group hover:border-emerald-500/30 transition-colors">
                        <h3 className="font-bold text-slate-200 mb-4 flex items-center gap-2"><Clock size={18} className="text-emerald-400"/> Завантаження</h3>
                        <div className="relative h-4 bg-cyber-900 rounded-full overflow-hidden mb-2">
                            <div 
                                className={`absolute h-full transition-all duration-500 ${capacity.status === 'error' ? 'bg-red-500' : capacity.status === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                                style={{ width: `${Math.min(capacity.utilizationPct, 100)}%` }}
                            ></div>
                        </div>
                        <div className="flex justify-between text-xs text-slate-400">
                            <span>Призначено: {capacity.allocatedHours}h</span>
                            <span>Макс: {capacity.totalCapacity}h</span>
                        </div>
                        {capacity.status === 'error' && <p className="text-xs text-red-400 mt-2 font-bold">⚠️ ПЕРЕВАНТАЖЕННЯ! Ризик вигорання.</p>}
                        {capacity.status === 'warning' && <p className="text-xs text-amber-400 mt-2 font-bold">🟡 Високе завантаження. Слідкуй.</p>}
                        {capacity.status === 'ok' && <p className="text-xs text-emerald-400 mt-2">Оптимальне завантаження. Доступно ще {capacity.availableHours}h.</p>}
                    </div>

                    {/* Roles Capability */}
                    <div className="glass-panel rounded-xl p-5 shadow-lg group hover:border-blue-500/30 transition-colors">
                         <h3 className="font-bold text-slate-200 mb-4 flex items-center gap-2"><Briefcase size={18} className="text-blue-400"/> Здібності (Ролі)</h3>
                         <div className="flex flex-wrap gap-2">
                             {state.roleProfiles.map(rp => (
                                 <button
                                    key={rp.id}
                                    onClick={() => handleRoleToggle(rp.id)}
                                    className={`px-3 py-1 text-xs rounded-full border transition-colors ${person.roleProfileIds.includes(rp.id) ? 'bg-cyber-accent/20 text-cyber-accent border-cyber-accent' : 'bg-cyber-900 text-slate-500 border-cyber-700 hover:border-slate-400'}`}
                                 >
                                     {rp.name}
                                 </button>
                             ))}
                         </div>
                    </div>
                </div>

                {/* Right Column: Assignments */}
                <div className="lg:col-span-2">
                    <div className="glass-panel rounded-xl overflow-hidden min-h-[500px] flex flex-col shadow-lg">
                        <div className="p-4 border-b border-cyber-700 flex justify-between items-center bg-cyber-900/30">
                             <h3 className="font-bold text-white">Активні Призначення</h3>
                             <button onClick={() => setShowAssignModal(true)} className="bg-cyber-accent text-cyber-900 px-4 py-2 rounded-lg font-bold hover:bg-cyan-400 transition-colors flex items-center gap-2 shadow-md">
                                 <Plus size={16}/> Призначити
                             </button>
                        </div>
                        
                        <div className="p-4 flex-1">
                            {personAssignments.length === 0 ? (
                                <div className="text-center text-slate-500 mt-10 p-4 border-2 border-dashed border-white/5 rounded-xl">Немає активних призначень.</div>
                            ) : (
                                <table className="w-full text-sm text-left">
                                    <thead className="text-slate-500 border-b border-cyber-700">
                                        <tr>
                                            <th className="pb-2 font-medium">Процес</th>
                                            <th className="pb-2 font-medium">Роль</th>
                                            <th className="pb-2 font-medium">Годин/Тиждень</th>
                                            <th className="pb-2 font-medium text-right">Дії</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-slate-300">
                                        {personAssignments.map(assign => {
                                            const process = state.processes.find(p => p.id === assign.processId);
                                            const role = state.roleProfiles.find(r => r.id === assign.roleProfileId);
                                            return (
                                                <tr key={assign.id} className="border-b border-cyber-700/50 last:border-0 hover:bg-cyber-800/20 transition-colors">
                                                    <td className="py-3">{process?.name || 'Unknown Process'}</td>
                                                    <td className="py-3 flex items-center gap-2">
                                                        <div className="w-2 h-2 rounded-full" style={{background: role?.color}}></div>
                                                        {role?.name || 'Unknown Role'}
                                                    </td>
                                                    <td className="py-3 font-mono">{assign.allocationHours}h</td>
                                                    <td className="py-3 text-right">
                                                        <button onClick={() => handleDeleteAssignment(assign.id)} className="text-slate-500 hover:text-red-400">
                                                            <Trash2 size={14}/>
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Assign Modal */}
            {showAssignModal && (
                <div className="fixed inset-0 bg-cyber-900/80 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
                    <div className="glass-panel rounded-xl p-6 w-full max-w-md shadow-2xl border-cyber-accent/30 animate-in zoom-in-95 duration-300">
                        <h3 className="text-lg font-bold text-white mb-4">Призначити на Процес</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs uppercase text-slate-500 block mb-1">Процес</label>
                                <select className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" value={assignProcessId} onChange={e => setAssignProcessId(e.target.value)}>
                                    <option value="">Оберіть Процес...</option>
                                    {state.processes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs uppercase text-slate-500 block mb-1">Роль в Процесі</label>
                                <select className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" value={assignRoleId} onChange={e => setAssignRoleId(e.target.value)}>
                                    <option value="">Оберіть Роль...</option>
                                    {/* Only show roles relevant to selected process if possible, or all */}
                                    {assignProcessId 
                                        ? state.processes.find(p => p.id === assignProcessId)?.passport.roleProfileIds.map(rid => {
                                            const r = state.roleProfiles.find(rp => rp.id === rid);
                                            return r ? <option key={r.id} value={r.id}>{r.name}</option> : null;
                                          })
                                        : state.roleProfiles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)
                                    }
                                </select>
                            </div>
                            <div>
                                <label className="text-xs uppercase text-slate-500 block mb-1">Тижнева Алокація Годин</label>
                                <input type="number" className="w-full bg-cyber-900 border border-cyber-700 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent" value={assignHours} onChange={e => setAssignHours(Number(e.target.value))} />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 mt-6">
                            <button onClick={() => setShowAssignModal(false)} className="bg-cyber-700 hover:bg-cyber-600 text-white px-4 py-2 rounded-lg font-bold transition-colors">Скасувати</button>
                            <button onClick={handleAddAssignment} className="bg-cyber-accent text-cyber-900 px-4 py-2 rounded-lg font-bold hover:bg-cyan-400 transition-colors">Призначити</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
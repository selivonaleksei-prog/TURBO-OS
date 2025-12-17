import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { X, Pencil, Info, Trash2, BrainCircuit, Lightbulb, Award, DollarSign, ArrowLeft, Loader2, Sparkles, UserCog } from 'lucide-react';
import { toast } from 'sonner';
import { RoleProfile } from '../types';
import { useWorkspace } from '../context/WorkspaceContext';
import { aiClient } from '../services/aiClient';
import { RoleCompetencyMatrix } from '../components/RoleCompetencyMatrix';

export const RoleProfilePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { state, dispatch } = useWorkspace();

    const roleProfile = useMemo(() => state.roleProfiles.find(rp => rp.id === id), [state.roleProfiles, id]);

    const [activeTab, setActiveTab] = useState<'details' | 'competencies'>('details');

    const [editName, setEditName] = useState(roleProfile?.name || '');
    const [editSlug, setEditSlug] = useState(roleProfile?.slug || '');
    const [editCategory, setEditCategory] = useState(roleProfile?.category || 'Custom');
    const [editMission, setEditMission] = useState(roleProfile?.mission || '');
    const [editAccountability, setEditAccountability] = useState(roleProfile?.accountability || '');
    const [editResponsibilities, setEditResponsibilities] = useState(roleProfile?.responsibilities.join('\n') || '');
    const [editKpiFocus, setEditKpiFocus] = useState(roleProfile?.kpiFocus.join('\n') || '');
    const [editActionsMindset, setEditActionsMindset] = useState(roleProfile?.actionsMindset.join('\n') || '');
    const [editToolsFrameworks, setEditToolsFrameworks] = useState(roleProfile?.toolsFrameworks.join('\n') || '');
    const [editDecisionRights, setEditDecisionRights] = useState(roleProfile?.decisionRights.join('\n') || '');
    const [editInterfaces, setEditInterfaces] = useState(roleProfile?.interfaces.join('\n') || '');
    const [editArtifacts, setEditArtifacts] = useState(roleProfile?.artifacts.join('\n') || '');
    const [editCadence, setEditCadence] = useState(roleProfile?.cadence.join('\n') || '');
    const [editAntiPatterns, setEditAntiPatterns] = useState(roleProfile?.antiPatterns.join('\n') || '');
    const [editCompetencies, setEditCompetencies] = useState(roleProfile?.competencies.join('\n') || '');
    const [editColor, setEditColor] = useState(roleProfile?.color || '#94a3b8');
    const [editHourlyRate, setEditHourlyRate] = useState(roleProfile?.defaultHourlyRate || 0);

    const [isGenerating, setIsGenerating] = useState(false);
    const [isImproving, setIsImproving] = useState(false);

    useEffect(() => {
        if (roleProfile) {
            setEditName(roleProfile.name);
            setEditSlug(roleProfile.slug);
            setEditCategory(roleProfile.category);
            setEditMission(roleProfile.mission);
            setEditAccountability(roleProfile.accountability);
            setEditResponsibilities(roleProfile.responsibilities.join('\n'));
            setEditKpiFocus(roleProfile.kpiFocus.join('\n'));
            setEditActionsMindset(roleProfile.actionsMindset.join('\n'));
            setEditToolsFrameworks(roleProfile.toolsFrameworks.join('\n'));
            setEditDecisionRights(roleProfile.decisionRights.join('\n'));
            setEditInterfaces(roleProfile.interfaces.join('\n'));
            setEditArtifacts(roleProfile.artifacts.join('\n'));
            setEditCadence(roleProfile.cadence.join('\n'));
            setEditAntiPatterns(roleProfile.antiPatterns.join('\n'));
            setEditCompetencies(roleProfile.competencies.join('\n'));
            setEditColor(roleProfile.color || '#94a3b8');
            setEditHourlyRate(roleProfile.defaultHourlyRate || 0);
        }
    }, [roleProfile]);

    const usageData = useMemo(() => {
        if (!roleProfile) return { processes: [], tasks: [], raciEntries: [] };

        const processes: { id: string; name: string; level: string; process_owner_role_profile_id?: string }[] = [];
        const tasks: { id: string; title: string; backlogId: string; epicId: string }[] = [];
        const raciEntries: { processId: string; activity: string; accountable: boolean }[] = [];

        state.processes.forEach(p => {
            if (p.passport.roleProfileIds.includes(roleProfile.id)) {
                processes.push({ id: p.id, name: p.name, level: p.level, process_owner_role_profile_id: p.process_owner_role_profile_id });
            }
            if (p.process_owner_role_profile_id === roleProfile.id && !processes.some(pr => pr.id === p.id)) {
                processes.push({ id: p.id, name: p.name, level: p.level, process_owner_role_profile_id: p.process_owner_role_profile_id });
            }
            p.flow.nodes.forEach(node => {
                if (node.data.roleProfileId === roleProfile.id && !processes.some(pr => pr.id === p.id)) {
                    processes.push({ id: p.id, name: p.name, level: p.level, process_owner_role_profile_id: p.process_owner_role_profile_id });
                }
            });
        });

        state.backlogs.forEach(b => {
            b.epics.forEach(e => {
                e.tasks.forEach(t => {
                    if (t.ownerRoleProfileId === roleProfile.id) {
                        tasks.push({ id: t.id, title: t.title, backlogId: b.id, epicId: e.id });
                    }
                });
            });
        });

        state.racis.forEach(r => {
            r.matrix.forEach(row => {
                if (row.roleProfileId === roleProfile.id) {
                    raciEntries.push({ processId: r.processId, activity: row.activity, accountable: row.accountable });
                }
            });
        });

        return { processes, tasks, raciEntries };
    }, [roleProfile, state.processes, state.backlogs, state.racis]);

    if (!roleProfile) {
        return (
            <div className="flex items-center justify-center h-full text-slate-500">
                Профіль ролі не знайдено 😕
            </div>
        );
    }

    const handleUpdate = () => {
        const updates: Partial<RoleProfile> & { id: string } = {
            id: roleProfile.id,
            name: editName,
            slug: editSlug,
            category: editCategory,
            mission: editMission,
            accountability: editAccountability,
            responsibilities: editResponsibilities.split('\n').filter(Boolean),
            kpiFocus: editKpiFocus.split('\n').filter(Boolean),
            actionsMindset: editActionsMindset.split('\n').filter(Boolean),
            toolsFrameworks: editToolsFrameworks.split('\n').filter(Boolean),
            decisionRights: editDecisionRights.split('\n').filter(Boolean),
            interfaces: editInterfaces.split('\n').filter(Boolean),
            artifacts: editArtifacts.split('\n').filter(Boolean),
            cadence: editCadence.split('\n').filter(Boolean),
            antiPatterns: editAntiPatterns.split('\n').filter(Boolean),
            competencies: editCompetencies.split('\n').filter(Boolean),
            color: editColor,
            defaultHourlyRate: Number(editHourlyRate),
            updatedAt: new Date().toISOString(),
        };

        dispatch({ type: 'UPDATE_ROLE_PROFILE', payload: updates });
        toast.success(`Профіль "${roleProfile.name}" оновлено ✨`);
    };

    const handleDelete = () => {
        if (roleProfile.isSystem) {
            toast.error('Системні профілі ролей не можуть бути видалені.');
            return;
        }

        if (usageData.processes.length > 0 || usageData.tasks.length > 0 || usageData.raciEntries.length > 0) {
            toast.error('Цей профіль ролі використовується. Спочатку видаліть його з усіх процесів/задач/RACI.');
            return;
        }

        if (confirm(`Видалити профіль ролі "${roleProfile.name}"? Ця дія незворотня.`)) {
            dispatch({ type: 'DELETE_ROLE_PROFILE', payload: roleProfile.id });
            toast.info(`Профіль "${roleProfile.name}" видалено.`);
            navigate('/roles');
        }
    };

    const handleGenerateWithAI = async () => {
        setIsGenerating(true);
        toast.info('ШІ генерує деталі профілю ролі...');
        try {
            const generatedProfile = await aiClient.generateRoleProfileFromText(roleProfile.name);
            const updates: Partial<RoleProfile> & { id: string } = {
                id: roleProfile.id,
                ...generatedProfile,
                name: roleProfile.name,
                slug: roleProfile.slug,
                isSystem: roleProfile.isSystem,
                createdAt: roleProfile.createdAt,
                updatedAt: new Date().toISOString(),
            };
            dispatch({ type: 'UPDATE_ROLE_PROFILE', payload: updates });
            toast.success('Профіль ролі заповнено AI ✨');
        } catch (error) {
            console.error('Failed to generate role profile with AI:', error);
            toast.error('Не вдалося згенерувати профіль ролі за допомогою AI.');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleImproveWithAI = async () => {
        setIsImproving(true);
        toast.info('ШІ покращує деталі профілю ролі...');
        try {
            const improvedProfile = await aiClient.improveRoleProfile(roleProfile);
            const updates: Partial<RoleProfile> & { id: string } = {
                id: roleProfile.id,
                ...improvedProfile,
                updatedAt: new Date().toISOString(),
            };
            dispatch({ type: 'UPDATE_ROLE_PROFILE', payload: updates });
            toast.success('Профіль ролі покращено AI ✨');
        } catch (error) {
            console.error('Failed to improve role profile with AI:', error);
            toast.error('Не вдалося покращити профіль ролі за допомогою AI.');
        } finally {
            setIsImproving(false);
        }
    };


    const renderField = (label: string, value: string | string[], setter: React.Dispatch<React.SetStateAction<string>>) => (
        <div>
            <label className="block text-xs uppercase text-slate-500 mb-1">{label}</label>
            {Array.isArray(value) ? (
                <textarea
                    value={value.join('\n')}
                    onChange={(e) => setter(e.target.value)}
                    rows={Math.max(3, value.length)}
                    className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent resize-none"
                    disabled={roleProfile.isSystem}
                />
            ) : (
                <input
                    type="text"
                    value={value}
                    onChange={(e) => setter(e.target.value)}
                    className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent"
                    disabled={roleProfile.isSystem || label === 'Slug'}
                />
            )}
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center justify-between border-b border-cyber-700 pb-4 animate-in fade-in slide-in-from-top-8 duration-700">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/roles')} className="text-slate-400 hover:text-white"><ArrowLeft size={24} /></button>
                    <h2 className="text-2xl font-light text-white flex items-center gap-2">
                        <UserCog className="text-cyber-accent"/> Профіль Ролі: <span className="font-bold">{roleProfile.name}</span>
                    </h2>
                </div>
                {/* Close button handled by navigation */}
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-cyber-700">
                <button 
                    onClick={() => setActiveTab('details')}
                    className={`px-4 py-2 text-sm font-bold border-b-2 transition-colors ${activeTab === 'details' ? 'border-cyber-accent text-white' : 'border-transparent text-slate-500 hover:text-white'}`}
                >
                    Деталі
                </button>
                <button 
                    onClick={() => setActiveTab('competencies')}
                    className={`px-4 py-2 text-sm font-bold border-b-2 transition-colors ${activeTab === 'competencies' ? 'border-cyber-accent text-white' : 'border-transparent text-slate-500 hover:text-white'}`}
                >
                    Компетенції
                </button>
            </div>

            <div className="glass-panel rounded-xl p-6 space-y-6 shadow-lg">
                
                {activeTab === 'details' && (
                    <>
                        {/* AI Actions */}
                        <div className="flex gap-4 border-b border-cyber-700 pb-4">
                            <button
                                onClick={handleGenerateWithAI}
                                disabled={isGenerating || roleProfile.isSystem}
                                className="flex-1 bg-cyber-accent text-cyber-900 px-4 py-2 rounded-lg font-bold hover:bg-cyan-400 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-md hover:shadow-cyan-500/20"
                            >
                                {isGenerating ? <Loader2 size={16} className="animate-spin"/> : <> <BrainCircuit size={16} /> Згенерувати AI </>}
                            </button>
                            <button
                                onClick={handleImproveWithAI}
                                disabled={isImproving || roleProfile.isSystem}
                                className="flex-1 border border-cyber-700 text-slate-300 px-4 py-2 rounded-lg font-bold hover:bg-cyber-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-md hover:shadow-white/10"
                            >
                                {isImproving ? <Loader2 size={16} className="animate-spin"/> : <> <Lightbulb size={16} /> Покращити AI </>}
                            </button>
                        </div>

                        {/* Core Role Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {renderField('Назва Ролі', editName, setEditName)}
                            {renderField('Slug', editSlug, setEditSlug)}
                            <div>
                                <label className="block text-xs uppercase text-slate-500 mb-1">Категорія</label>
                                <select
                                    value={editCategory}
                                    onChange={(e) => setEditCategory(e.target.value)}
                                    className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent"
                                    disabled={roleProfile.isSystem}
                                >
                                    {['Leadership', 'Operational', 'Support', 'Technical', 'External', 'Custom', 'Migrated'].map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="block text-xs uppercase text-slate-500 mb-1">Колір</label>
                                    <input
                                        type="color"
                                        value={editColor}
                                        onChange={(e) => setEditColor(e.target.value)}
                                        className="w-full h-10 bg-cyber-900 border border-cyber-700 rounded-lg cursor-pointer"
                                        disabled={roleProfile.isSystem}
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="block text-xs uppercase text-emerald-500 font-bold mb-1 flex items-center gap-1"><DollarSign size={12}/> Ставка ($/h)</label>
                                    <input
                                        type="number"
                                        value={editHourlyRate}
                                        onChange={(e) => setEditHourlyRate(Number(e.target.value))}
                                        className="w-full h-10 bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white text-sm"
                                        disabled={roleProfile.isSystem}
                                    />
                                </div>
                            </div>
                        </div>

                        {renderField('Місія', editMission, setEditMission)}
                        {renderField('Підзвітність', editAccountability, setEditAccountability)}
                        {renderField('Відповідальності', editResponsibilities.split('\n'), setEditResponsibilities)}
                        
                        {/* More lists... */}
                        <details className="text-slate-400 cursor-pointer p-2 rounded hover:bg-cyber-900/50 transition-colors">
                            <summary className="text-sm font-bold text-cyber-accent hover:underline flex items-center gap-2">
                                <Info size={16}/> Більше параметрів...
                            </summary>
                            <div className="space-y-4 mt-4 pl-4 border-l border-cyber-700">
                                {renderField('KPI Фокус', editKpiFocus.split('\n'), setEditKpiFocus)}
                                {renderField('Принципи Дій', editActionsMindset.split('\n'), setEditActionsMindset)}
                                {renderField('Інструменти', editToolsFrameworks.split('\n'), setEditToolsFrameworks)}
                                {renderField('Права', editDecisionRights.split('\n'), setEditDecisionRights)}
                                {renderField('Інтерфейси', editInterfaces.split('\n'), setEditInterfaces)}
                                {renderField('Артефакти', editArtifacts.split('\n'), setEditArtifacts)}
                                {renderField('Каденції', editCadence.split('\n'), setEditCadence)}
                                {renderField('Антипатерни', editAntiPatterns.split('\n'), setEditAntiPatterns)}
                                {renderField('Компетенції (Text)', editCompetencies.split('\n'), setEditCompetencies)}
                            </div>
                        </details>

                        {/* Usage Data */}
                        <div className="space-y-4 pt-4 border-t border-cyber-700">
                            <h4 className="font-bold text-white border-b border-cyber-700 pb-2 flex items-center gap-2"><Info size={16} className="text-slate-500"/> Використовується в:</h4>
                            <div className="text-xs text-slate-500">
                                <p>Ця роль використовується в: </p>
                                <ul className="list-disc list-inside ml-2">
                                    {usageData.processes.length > 0 && <li>{usageData.processes.length} процесах</li>}
                                    {usageData.tasks.length > 0 && <li>{usageData.tasks.length} задачах</li>}
                                    {usageData.raciEntries.length > 0 && <li>{usageData.raciEntries.length} RACI записах</li>}
                                    {(usageData.processes.length === 0 && usageData.tasks.length === 0 && usageData.raciEntries.length === 0) && <li>Ніде не використовується.</li>}
                                </ul>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-4 pt-4 border-t border-cyber-700">
                            {!roleProfile.isSystem && (
                                <button onClick={handleUpdate} className="flex-1 bg-cyber-accent text-cyber-900 px-6 py-2 rounded-lg font-bold hover:bg-cyan-400 transition-colors disabled:opacity-50 shadow-md hover:shadow-cyan-500/20">
                                    Зберегти Зміни
                                </button>
                            )}
                            {!roleProfile.isSystem && (
                                <button onClick={handleDelete} className="flex-1 bg-red-900/30 text-red-500 border border-red-900 px-6 py-2 rounded-lg font-bold hover:bg-red-900/50 transition-colors disabled:opacity-50 shadow-md hover:shadow-red-500/20">
                                    <Trash2 size={16} className="inline mr-2"/> Видалити Роль
                                </button>
                            )}
                        </div>
                    </>
                )}

                {activeTab === 'competencies' && (
                    <RoleCompetencyMatrix role={roleProfile} />
                )}
            </div>
        </div>
    );
};
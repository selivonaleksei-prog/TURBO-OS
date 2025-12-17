import React, { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { FileText, Download, Loader2, BookOpen, BarChart3, Users, GraduationCap, CheckCircle, AlertCircle, FileJson, Layers } from 'lucide-react';
import { ArtifactTemplateId, ArtifactFormat, ArtifactJob } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { generateOperatingBook, generateKpiRaciPack, generateCapacityReport, generateSkillsGapPack } from '../services/artifacts/generators';
import { toast } from 'sonner';

export const Artifacts: React.FC = () => {
    const { state } = useWorkspace();
    const [scopeType, setScopeType] = useState<'all' | 'process' | 'person'>('all');
    const [selectedId, setSelectedId] = useState<string>('');
    const [jobs, setJobs] = useState<ArtifactJob[]>([]);

    // --- Artifact Definitions ---
    const artifacts = [
        {
            id: 'operating_book',
            title: 'Операційна Книга',
            desc: 'Повний паспорт процесу, інструкції та опис кроків. "Біблія" виконання.',
            icon: BookOpen,
            color: 'text-blue-400',
            requiredScope: 'process',
            formats: ['pdf', 'docx'] as ArtifactFormat[]
        },
        {
            id: 'kpi_raci_pack',
            title: 'Пакет KPI & RACI',
            desc: 'Матриця відповідальності та метрики ефективності. Інструмент контролю.',
            icon: BarChart3,
            color: 'text-emerald-400',
            requiredScope: 'process',
            formats: ['pdf', 'csv'] as ArtifactFormat[]
        },
        {
            id: 'people_capacity',
            title: 'Звіт: Люди та Завантаження',
            desc: 'Звіт по завантаженню, утилізації ресурсів та перенавантаженням.',
            icon: Users,
            color: 'text-amber-400',
            requiredScope: 'all', // can support process too
            formats: ['pdf', 'csv'] as ArtifactFormat[]
        },
        {
            id: 'skills_gap_pack',
            title: 'Аналіз Розриву Компетенцій',
            desc: 'Аналіз розриву компетенцій (Вимоги vs Факт) та плани розвитку.',
            icon: GraduationCap,
            color: 'text-purple-400',
            requiredScope: 'all', // can support person too
            formats: ['pdf'] as ArtifactFormat[]
        }
    ];

    const handleGenerate = async (templateId: ArtifactTemplateId, format: ArtifactFormat) => {
        // Validation
        const artifactDef = artifacts.find(a => a.id === templateId);
        if (!artifactDef) return toast.error('Невідомий тип артефакту.');

        if ((artifactDef.requiredScope === 'process' && scopeType !== 'process') || 
            (artifactDef.requiredScope === 'person' && scopeType !== 'person')) 
        {
            return toast.error(`Цей артефакт вимагає вибору ${artifactDef.requiredScope === 'process' ? 'процесу' : 'людини'}.`);
        }

        if ((scopeType === 'process' || scopeType === 'person') && !selectedId) return toast.error('Оберіть конкретний об\'єкт для генерації.');

        const newJob: ArtifactJob = {
            id: uuidv4(),
            templateId,
            status: 'generating',
            scope: { type: scopeType, id: selectedId },
            format,
            createdAt: Date.now()
        };

        setJobs(prev => [newJob, ...prev]);
        toast.info(`Почато генерацію ${artifactDef.title} у форматі ${format.toUpperCase()}...`);

        try {
            let blob: Blob | null = null;
            let fileName = `${artifactDef.title.replace(/\s/g, '_')}_${scopeType === 'process' ? state.processes.find(p => p.id === selectedId)?.name : scopeType === 'person' ? state.people.find(p => p.id === selectedId)?.fullName : 'All'}_${Date.now()}.${format}`;
            fileName = fileName.replace(/[^a-zA-Z0-9._-]/g, ''); // Clean filename

            // --- Generation Logic Router ---
            switch (templateId) {
                case 'operating_book':
                    blob = await generateOperatingBook(newJob, state);
                    break;
                case 'kpi_raci_pack':
                    blob = await generateKpiRaciPack(newJob, state);
                    break;
                case 'people_capacity':
                    blob = await generateCapacityReport(newJob, state);
                    break;
                case 'skills_gap_pack':
                    blob = await generateSkillsGapPack(newJob, state);
                    break;
            }

            if (blob) {
                const url = URL.createObjectURL(blob);
                setJobs(prev => prev.map(j => j.id === newJob.id ? { ...j, status: 'done', downloadUrl: url, fileName } : j));
                toast.success('Артефакт готовий! 📦');
            } else {
                throw new Error('No blob generated');
            }

        } catch (e: any) {
            console.error(e);
            setJobs(prev => prev.map(j => j.id === newJob.id ? { ...j, status: 'error', errorMessage: e.message } : j));
            toast.error(`Помилка генерації: ${e.message}`);
        }
    };

    return (
        <div className="w-full max-w-[1600px] mx-auto space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex justify-between items-center animate-in fade-in slide-in-from-top-8 duration-700">
                <div>
                    <h2 className="text-4xl font-light text-white mb-2 flex items-center gap-3 tracking-tight">
                        <FileText className="text-cyber-accent" size={36}/>
                        Центр <span className="font-bold text-cyber-accent">Артефактів</span>
                    </h2>
                    <p className="text-slate-400 text-sm tracking-wide mt-2">Генерація документів, звітів та операційних книг.</p>
                </div>
            </div>

            {/* Scope Selector */}
            <div className="glass-panel rounded-xl p-4 flex flex-wrap gap-4 items-center shadow-lg">
                <div className="flex items-center gap-2">
                    <span className="text-xs uppercase font-bold text-slate-500">Область даних:</span>
                    <select 
                        className="bg-cyber-900 border border-cyber-700 rounded p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent"
                        value={scopeType}
                        onChange={e => { setScopeType(e.target.value as any); setSelectedId(''); }}
                    >
                        <option value="all">Весь Воркспейс</option>
                        <option value="process">Конкретний Процес</option>
                        <option value="person">Конкретна Людина</option>
                    </select>
                </div>

                {scopeType === 'process' && (
                    <select 
                        className="bg-cyber-900 border border-cyber-700 rounded p-2 text-white text-sm flex-1 focus:ring-cyber-accent focus:border-cyber-accent"
                        value={selectedId}
                        onChange={e => setSelectedId(e.target.value)}
                    >
                        <option value="">Оберіть Процес...</option>
                        {state.processes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                )}

                {scopeType === 'person' && (
                    <select 
                        className="bg-cyber-900 border border-cyber-700 rounded p-2 text-white text-sm flex-1 focus:ring-cyber-accent focus:border-cyber-accent"
                        value={selectedId}
                        onChange={e => setSelectedId(e.target.value)}
                    >
                        <option value="">Оберіть Людину...</option>
                        {state.people.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                    </select>
                )}
            </div>

            {/* Artifact Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {artifacts.map(art => {
                    const isDisabled = (art.requiredScope === 'process' && scopeType !== 'process') || 
                                     (art.requiredScope === 'person' && scopeType !== 'person') ||
                                     ((scopeType === 'process' || scopeType === 'person') && !selectedId); // Disable if object not selected

                    return (
                        <div key={art.id} className={`glass-panel rounded-xl p-5 flex flex-col transition-all shadow-md ${isDisabled ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:border-cyber-accent hover:shadow-lg hover:shadow-cyan-500/10'}`}>
                            <div className="mb-4">
                                <art.icon size={32} className={`mb-3 ${art.color}`} />
                                <h3 className="text-lg font-bold text-white">{art.title}</h3>
                                <p className="text-xs text-slate-400 mt-2 h-10 line-clamp-2">{art.desc}</p>
                            </div>
                            
                            <div className="mt-auto pt-4 border-t border-cyber-700">
                                {isDisabled ? (
                                    <div className="text-xs text-amber-500 flex items-center gap-1">
                                        <AlertCircle size={12}/> {art.requiredScope === 'all' ? 'Виберіть об\'єкт' : `Потрібен Scope: ${art.requiredScope === 'process' ? 'Процес' : 'Людина'}`}
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-2">
                                        {art.formats.map(fmt => (
                                            <button 
                                                key={fmt}
                                                onClick={() => handleGenerate(art.id as any, fmt)}
                                                className="bg-cyber-900 hover:bg-cyber-700 text-slate-200 text-xs py-2 rounded-lg border border-cyber-700 uppercase font-bold shadow-sm hover:shadow-md"
                                                disabled={isDisabled}
                                            >
                                                {fmt}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Jobs History */}
            {jobs.length > 0 && (
                <div className="glass-panel rounded-xl overflow-hidden mt-8 shadow-lg">
                    <div className="p-4 border-b border-cyber-700 bg-cyber-900/30">
                        <h3 className="font-bold text-white text-sm uppercase">Історія Генерацій</h3>
                    </div>
                    <div className="divide-y divide-cyber-700">
                        {jobs.map(job => {
                            const artDef = artifacts.find(a => a.id === job.templateId);
                            return (
                                <div key={job.id} className="p-4 flex items-center justify-between hover:bg-cyber-800/20 transition-colors">
                                    <div className="flex items-center gap-3">
                                        {job.status === 'generating' && <Loader2 size={18} className="animate-spin text-cyber-accent" />}
                                        {job.status === 'done' && <CheckCircle size={18} className="text-emerald-400" />}
                                        {job.status === 'error' && <AlertCircle size={18} className="text-red-400" />}
                                        <div>
                                            <div className="text-sm font-bold text-white">
                                                {artDef?.title || job.templateId}
                                                <span className="text-xs font-normal text-slate-500 ml-2 uppercase border border-cyber-700 px-1 rounded">{job.format}</span>
                                            </div>
                                            <p className="text-xs text-slate-500">
                                                {job.scope.type === 'process' && state.processes.find(p => p.id === job.scope.id)?.name}
                                                {job.scope.type === 'person' && state.people.find(p => p.id === job.scope.id)?.fullName}
                                                {job.scope.type === 'all' && 'Весь воркспейс'}
                                            </p>
                                            {job.errorMessage && <p className="text-xs text-red-400">{job.errorMessage}</p>}
                                        </div>
                                    </div>
                                    {job.status === 'done' && job.downloadUrl && (
                                        <a 
                                            href={job.downloadUrl} 
                                            download={job.fileName} 
                                            className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg flex items-center gap-2 font-bold shadow-sm"
                                        >
                                            <Download size={14}/> Завантажити
                                        </a>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};
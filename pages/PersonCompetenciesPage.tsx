import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import { computeGapsForPerson } from '../services/competencyUtils';
import { ArrowLeft, Target, Award, Play, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

export const PersonCompetenciesPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { state, dispatch } = useWorkspace();
    const person = state.people.find(p => p.id === id);

    const gaps = useMemo(() => {
        if (!person) return [];
        return computeGapsForPerson(person.id, state.assignments, state.roleCompetencyRequirements, state.personCompetencyAssessments);
    }, [person, state.assignments, state.roleCompetencyRequirements, state.personCompetencyAssessments]);

    // Calculate all competencies relevant to this person (from their roles)
    const personRoleIds = useMemo(() => new Set(state.assignments.filter(a => a.personId === id).map(a => a.roleProfileId)), [state.assignments, id]);
    
    const relevantCompetencyIds = useMemo(() => {
        const ids = new Set<string>();
        state.roleCompetencyRequirements.forEach(r => {
            if (personRoleIds.has(r.roleId)) ids.add(r.competencyId);
        });
        return Array.from(ids);
    }, [state.roleCompetencyRequirements, personRoleIds]);

    if (!person) return null;

    const handleAssessmentChange = (competencyId: string, level: number, assessor: 'self' | 'manager') => {
        dispatch({
            type: 'PERSON_ASSESSMENT_SET',
            payload: {
                id: uuidv4(), // Will be ignored by reducer in upsert logic if match found
                personId: person.id,
                competencyId,
                assessedLevel: level as any,
                assessor,
                updatedAt: Date.now(),
                createdAt: Date.now()
            }
        });
    };

    const handleGenerateDevPlan = () => {
        // Simple generation: create items for all gaps > 0
        const items = gaps.map(gap => ({
            id: uuidv4(),
            competencyId: gap.competencyId,
            targetLevel: gap.requiredLevel as any,
            actions: [
                { id: uuidv4(), title: 'Зробити self-study по темі', done: false },
                { id: uuidv4(), title: 'Отримати менторську сесію', done: false }
            ]
        }));

        if (items.length === 0) return toast.info('Гепів немає, план не потрібен 🎉');

        dispatch({
            type: 'DEVPLAN_GENERATE',
            payload: {
                id: uuidv4(),
                personId: person.id,
                items,
                createdAt: Date.now(),
                updatedAt: Date.now()
            }
        });
        toast.success('Development Plan створено!');
        navigate(`/people/${person.id}/development`);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-10">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(`/people/${person.id}`)} className="text-slate-400 hover:text-white"><ArrowLeft size={24} /></button>
                <div className="flex-1">
                    <h1 className="text-2xl font-light text-white flex items-center gap-2">
                        <Award className="text-cyber-accent"/> Компетенції: {person.fullName}
                    </h1>
                </div>
                <button 
                    onClick={handleGenerateDevPlan}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2"
                >
                    <Play size={18}/> Generate Development Plan
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {relevantCompetencyIds.length === 0 && <div className="text-center text-slate-500 py-10">Немає вимог до компетенцій для призначених ролей.</div>}
                    
                    {relevantCompetencyIds.map(compId => {
                        const comp = state.competencies.find(c => c.id === compId);
                        const reqLevel = Math.max(...state.roleCompetencyRequirements
                            .filter(r => r.competencyId === compId && personRoleIds.has(r.roleId))
                            .map(r => r.requiredLevel), 0);
                        
                        const selfAss = state.personCompetencyAssessments.find(a => a.personId === person.id && a.competencyId === compId && a.assessor === 'self')?.assessedLevel || 0;
                        const mgrAss = state.personCompetencyAssessments.find(a => a.personId === person.id && a.competencyId === compId && a.assessor === 'manager')?.assessedLevel || 0;
                        
                        const actual = Math.max(selfAss, mgrAss);
                        const gap = reqLevel - actual;

                        return (
                            <div key={compId} className="bg-cyber-800 border border-cyber-700 rounded-xl p-4">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h4 className="font-bold text-white text-lg">{comp?.name}</h4>
                                        <p className="text-xs text-slate-400">{comp?.description}</p>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs text-slate-500 uppercase">Gap</div>
                                        <div className={`font-bold text-lg ${gap > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                                            {gap > 0 ? `-${gap}` : 'OK'}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div className="bg-cyber-900/50 p-2 rounded">
                                        <div className="text-xs text-slate-500 mb-1">Required</div>
                                        <div className="font-mono text-emerald-400 font-bold text-xl">L{reqLevel}</div>
                                    </div>
                                    <div className="bg-cyber-900/50 p-2 rounded">
                                        <div className="text-xs text-slate-500 mb-1">Self Rating</div>
                                        <div className="flex justify-center gap-1">
                                            {[1,2,3,4,5].map(l => (
                                                <button 
                                                    key={l} 
                                                    onClick={() => handleAssessmentChange(compId, l, 'self')}
                                                    className={`w-4 h-6 rounded-sm transition-colors ${l <= selfAss ? 'bg-blue-500' : 'bg-cyber-700 hover:bg-cyber-600'}`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="bg-cyber-900/50 p-2 rounded border border-cyber-700">
                                        <div className="text-xs text-amber-500 mb-1 font-bold">Manager Rating</div>
                                        <div className="flex justify-center gap-1">
                                            {[1,2,3,4,5].map(l => (
                                                <button 
                                                    key={l} 
                                                    onClick={() => handleAssessmentChange(compId, l, 'manager')}
                                                    className={`w-4 h-6 rounded-sm transition-colors ${l <= mgrAss ? 'bg-amber-500' : 'bg-cyber-700 hover:bg-cyber-600'}`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Summary Panel */}
                <div className="space-y-6">
                    <div className="bg-cyber-800 border border-cyber-700 rounded-xl p-5">
                        <h3 className="font-bold text-white mb-4 flex items-center gap-2"><Target size={18}/> Gap Analysis Summary</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-400">Total Competencies</span>
                                <span className="text-white">{relevantCompetencyIds.length}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-400">Critical Gaps</span>
                                <span className="text-red-400 font-bold">{gaps.length}</span>
                            </div>
                            <div className="w-full bg-cyber-900 h-2 rounded-full overflow-hidden mt-2">
                                <div 
                                    className="bg-emerald-500 h-full" 
                                    style={{ width: `${((relevantCompetencyIds.length - gaps.length) / (relevantCompetencyIds.length || 1)) * 100}%` }} 
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
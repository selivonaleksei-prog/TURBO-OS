import React, { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { aiClient } from '../services/aiClient';
import { BrainCircuit, Loader2, LayoutList, Kanban, GripVertical, CheckCircle, Target, Zap, Plus, GitMerge, BarChart3, ArrowRight, Sparkles, Users, UserCog, ShieldCheck } from 'lucide-react';
import { Task } from '../types';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { DndContext, useDraggable, useDroppable, DragEndEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { v4 as uuidv4 } from 'uuid';

// --- DnD Components ---

interface DraggableTaskProps {
    task: Task;
    epicTitle?: string;
    onClick: () => void;
    isProcessing: boolean;
    roleProfiles: any[];
}

const DraggableTask: React.FC<DraggableTaskProps> = ({ task, epicTitle, onClick, isProcessing, roleProfiles }) => {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({
        id: task.id,
        data: { task }
    });
    const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;
    const navigate = useNavigate();

    const ownerRole = task.ownerRoleProfileId ? roleProfiles.find(rp => rp.id === task.ownerRoleProfileId) : null;

    return (
        <div 
            ref={setNodeRef} 
            style={style} 
            {...listeners} 
            {...attributes}
            className="glass-panel border border-white/5 p-4 rounded-xl mb-3 hover:border-cyber-accent/40 group shadow-sm hover:shadow-lg transition-all touch-none relative overflow-hidden backdrop-blur-md"
        >
             <div className="absolute top-0 left-0 w-1 h-full bg-cyber-accent/20 group-hover:bg-cyber-accent transition-colors"></div>
             <div className="flex justify-between items-start mb-2 pl-3">
                <div className="flex items-center gap-3">
                    <GripVertical size={14} className="text-slate-600 cursor-grab hover:text-slate-300" />
                    <h5 className="font-semibold text-slate-100 text-sm leading-tight">{task.title}</h5>
                </div>
                {epicTitle && <span className="text-[9px] text-slate-400 bg-white/5 px-2 py-1 rounded-md border border-white/5 tracking-wider">{epicTitle}</span>}
             </div>
             <p className="text-xs text-slate-500 mb-3 pl-8 line-clamp-2 leading-relaxed">{task.description}</p>
             <div className="pl-8 flex items-center gap-3 justify-between">
                {ownerRole ? (
                    <span className="text-[10px] text-slate-300 px-2 py-1 rounded-full border border-white/5 flex items-center gap-1.5 bg-white/5">
                        <div className="w-1.5 h-1.5 rounded-full shadow-[0_0_5px_currentColor]" style={{ background: ownerRole.color, color: ownerRole.color }}></div>
                        {ownerRole.name}
                    </span>
                ) : <span className="text-[10px] text-slate-600 italic">No Role</span>}
                
                <div className="flex items-center gap-1">
                    {task.linkedProcessId ? (
                        <>
                            <button 
                                onClick={(e) => { e.stopPropagation(); navigate('/kpi'); }} 
                                className="text-[10px] text-emerald-400 p-1.5 rounded-md hover:bg-emerald-950/30 transition-colors border border-transparent hover:border-emerald-900/50"
                                title="Go to KPIs"
                            >
                                <BarChart3 size={12}/>
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); navigate('/kpi'); }} // Redirect to KPI studio where RACI is also located
                                className="text-[10px] text-indigo-400 p-1.5 rounded-md hover:bg-indigo-950/30 transition-colors border border-transparent hover:border-indigo-900/50"
                                title="Go to RACI"
                            >
                                <ShieldCheck size={12}/>
                            </button>
                            <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-bold bg-emerald-950/30 px-3 py-1 rounded-full border border-emerald-900/50 ml-1">
                                <CheckCircle size={10}/> Process Ready
                            </span>
                        </>
                    ) : (
                        <button 
                            onClick={(e) => { e.stopPropagation(); onClick(); }}
                            onPointerDown={(e) => e.stopPropagation()} 
                            className="text-[10px] text-cyber-accent hover:text-white flex items-center gap-1.5 transition-colors bg-cyber-accent/10 hover:bg-cyber-accent/20 px-3 py-1 rounded-full border border-cyber-accent/20 font-medium"
                        >
                            {isProcessing ? <Loader2 size={10} className="animate-spin"/> : <BrainCircuit size={10}/>} Generate
                        </button>
                    )}
                </div>
             </div>
        </div>
    );
};

const DroppableColumn = ({ id, title, tasks, onGenerate, roleProfiles }: { id: string; title: string; tasks: {task: Task, epicId: string, epicTitle: string, backlogId: string}[]; onGenerate: (bid: string, eid: string, t: Task) => void; roleProfiles: any[] }) => {
    const { setNodeRef } = useDroppable({ id });
    const isDone = id === 'done';

    return (
        <div ref={setNodeRef} className="glass-panel rounded-2xl p-5 flex flex-col h-[600px] border-t-4 border-t-transparent hover:border-t-cyber-accent/20 transition-all duration-500">
            <h4 className={`text-sm font-bold uppercase mb-6 pb-3 border-b border-white/5 flex justify-between items-center tracking-widest ${isDone ? 'text-emerald-400' : 'text-slate-400'}`}>
                {title}
                <span className="bg-white/5 px-2 py-1 rounded-md text-xs font-mono text-slate-300">{tasks.length}</span>
            </h4>
            <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin space-y-1">
                {tasks.map(item => (
                    <DraggableTask 
                        key={item.task.id} 
                        task={item.task} 
                        epicTitle={item.epicTitle}
                        isProcessing={false} 
                        onClick={() => onGenerate(item.backlogId, item.epicId, item.task)}
                        roleProfiles={roleProfiles}
                    />
                ))}
                {tasks.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-slate-600 text-xs border-2 border-dashed border-white/5 rounded-xl">
                        <LayoutList size={32} className="mb-3 opacity-20"/>
                        <p className="opacity-50">Empty State</p>
                    </div>
                )}
            </div>
        </div>
    );
};

// --- Planning Page ---

export const Planning: React.FC = () => {
  const { state, dispatch } = useWorkspace();
  const [planText, setPlanText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isProcessingTask, setIsProcessingTask] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const navigate = useNavigate();

  // Dnd-kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px minimum drag distance
      },
    })
  );

  const handleGenerateBacklog = async () => {
    if (!planText.trim()) return;
    setIsGenerating(true);
    try {
      dispatch({ type: 'ADD_PLAN', payload: planText });
      const backlog = await aiClient.generateBacklogFromPlan(planText);
      dispatch({ type: 'ADD_BACKLOG', payload: backlog });
      setPlanText('');
      toast.success('Беклог готовий! Налітай 🔥');
    } catch (e) {
      console.error(e);
      toast.error('ШІ втомився або щось пішло не так. Спробуй ще раз 🤖');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateProcess = async (backlogId: string, epicId: string, task: Task) => {
    setIsProcessingTask(task.id);
    toast.info(`Малюю процес для "${task.title}"...`);
    try {
      const process = await aiClient.generateProcessFromTask(task);
      dispatch({ type: 'ADD_PROCESS', payload: process });
      dispatch({ 
        type: 'UPDATE_TASK_LINK', 
        payload: { backlogId, epicId, taskId: task.id, processId: process.id }
      });
      toast.success('Процес створено! Переходимо в студію... 🚀');
      
      setTimeout(() => {
          navigate('/process', { state: { selectedProcessId: process.id } });
      }, 500);

    } catch (e) {
      console.error(e);
      toast.error('Не вийшло створити процес');
    } finally {
      setIsProcessingTask(null);
    }
  };

  const latestBacklog = state.backlogs.length > 0 ? state.backlogs[0] : null;
  const allTasks = latestBacklog ? latestBacklog.epics.flatMap(epic => 
    epic.tasks.map(task => ({ task, epicId: epic.id, epicTitle: epic.title, backlogId: latestBacklog.id }))
  ) : [];

  const handleDragEnd = (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;
      const taskId = active.id as string;
      const newStatus = over.id as Task['status'];
      const item = allTasks.find(t => t.task.id === taskId);
      if (item && item.task.status !== newStatus) {
          dispatch({
              type: 'UPDATE_TASK_STATUS',
              payload: { backlogId: item.backlogId, epicId: item.epicId, taskId: taskId, status: newStatus }
          });
      }
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto space-y-8 pb-20">
      {/* Unified Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 animate-in fade-in slide-in-from-top-8 duration-700">
        <div>
            <h2 className="text-4xl font-light text-white mb-2 tracking-tight">System <span className="font-bold text-cyber-accent">Overview</span></h2>
            <p className="text-slate-400 text-sm tracking-wide mt-2">Global architectural health & ongoing operations.</p>
        </div>
        <div className="flex gap-4">
            <button onClick={() => navigate('/people')} className="glass-panel hover:bg-white/10 text-slate-300 px-6 py-3 rounded-xl flex items-center gap-3 transition-all hover:scale-105 active:scale-95 shadow-lg">
                <Users size={18} className="text-emerald-400"/> New Person
            </button>
            <button onClick={() => navigate('/roles')} className="glass-panel hover:bg-white/10 text-slate-300 px-6 py-3 rounded-xl flex items-center gap-3 transition-all hover:scale-105 active:scale-95 shadow-lg">
                <UserCog size={18} className="text-amber-400"/> New Role
            </button>
        </div>
      </div>

      {/* AI Strategy Interface - Full Width Split */}
      <div className="glass-panel rounded-2xl p-1 relative overflow-hidden group animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
        <div className="absolute -left-20 -bottom-20 p-20 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity duration-1000">
            <Sparkles size={300} className="text-cyber-accent rotate-45"/>
        </div>
        
        <div className="bg-cyber-900/60 p-8 rounded-xl relative z-10 backdrop-blur-xl flex flex-col md:flex-row gap-8">
            <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-cyber-accent/10 border border-cyber-accent/30">
                        <BrainCircuit size={24} className="text-cyber-accent" />
                    </div>
                    <h3 className="text-xl font-bold text-white tracking-wide">AI Architect <span className="text-slate-500 font-normal">/ Strategy to Execution</span></h3>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed max-w-xl">
                    Describe a new strategic initiative, a problem to solve, or a product to launch. 
                    The AI will decompose it into a structured Backlog, Epics, and suggested Processes using strict architectural rules.
                </p>
                <div className="flex gap-4 pt-4">
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase text-slate-500 font-bold">Model</span>
                        <span className="text-xs text-cyber-accent font-mono bg-cyber-950 px-2 py-1 rounded border border-cyber-700">Gemini 1.5 Pro</span>
                    </div>
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase text-slate-500 font-bold">Latency</span>
                        <span className="text-xs text-emerald-400 font-mono bg-cyber-950 px-2 py-1 rounded border border-cyber-700">~1.2s</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col">
                <textarea
                    value={planText}
                    onChange={(e) => setPlanText(e.target.value)}
                    onKeyDown={(e) => { if (e.ctrlKey && e.key === 'Enter') handleGenerateBacklog(); }}
                    placeholder="e.g., 'Launch a mobile app for our Academy in Q4 2026. We need marketing, dev, and support processes...'"
                    className="flex-1 min-h-[160px] bg-cyber-950/50 border border-white/10 rounded-xl p-5 text-slate-200 focus:ring-1 focus:ring-cyber-accent focus:border-cyber-accent/50 focus:outline-none font-mono text-sm resize-none shadow-inner"
                />
                <div className="mt-4 flex justify-end">
                    <button
                        onClick={handleGenerateBacklog}
                        disabled={isGenerating || !planText.trim()}
                        className="flex items-center gap-2 bg-gradient-to-r from-cyber-accent to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white px-8 py-3 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_25px_rgba(6,182,212,0.3)] hover:shadow-[0_0_35px_rgba(6,182,212,0.5)] transform hover:-translate-y-0.5 active:translate-y-0"
                    >
                        {isGenerating ? <Loader2 className="animate-spin" /> : <Zap size={18} fill="currentColor" />}
                        Generate Strategy
                    </button>
                </div>
            </div>
        </div>
      </div>

      {/* Results Area - Kanban */}
      {latestBacklog && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div>
                <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-light text-white">{latestBacklog.title}</h3>
                    <span className="text-xs bg-cyber-accent/10 text-cyber-accent border border-cyber-accent/20 px-2 py-0.5 rounded-full font-mono">LATEST</span>
                </div>
                <span className="text-xs text-slate-500 font-mono mt-1 block">ID: {latestBacklog.id.slice(0,8)} • Created: {new Date(latestBacklog.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex bg-cyber-900 rounded-lg p-1 border border-white/5">
                <button onClick={() => setViewMode('list')} className={`p-2 rounded-md flex items-center gap-2 text-xs font-bold transition-all ${viewMode === 'list' ? 'bg-white/10 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}><LayoutList size={16} /> List</button>
                <button onClick={() => setViewMode('kanban')} className={`p-2 rounded-md flex items-center gap-2 text-xs font-bold transition-all ${viewMode === 'kanban' ? 'bg-white/10 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}><Kanban size={16} /> Kanban</button>
            </div>
          </div>

          {viewMode === 'list' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {latestBacklog.epics.map((epic) => (
                  <div key={epic.id} className="glass-panel border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-colors">
                    <h4 className="text-lg font-medium text-cyber-accent mb-6 flex items-center gap-3 pb-4 border-b border-white/5">
                        <Target size={20} className="opacity-80"/> {epic.title}
                    </h4>
                    <div className="space-y-3">
                      {epic.tasks.map((task) => (
                        <div key={task.id} className="bg-cyber-950/30 border border-white/5 p-4 rounded-xl hover:border-white/20 transition-all group flex flex-col gap-3">
                          <div className="flex justify-between items-start">
                            <h5 className="font-bold text-slate-200 text-sm leading-snug">{task.title}</h5>
                            <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-md border ${task.status === 'done' ? 'bg-emerald-950/50 border-emerald-900 text-emerald-400' : task.status === 'in-progress' ? 'bg-amber-950/50 border-amber-900 text-amber-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}`}>
                              {task.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>
                          <div className="flex gap-3 pt-2 border-t border-white/5 items-center mt-auto">
                            {task.linkedProcessId ? (
                               <button onClick={() => navigate('/process', { state: { selectedProcessId: task.linkedProcessId } })} className="text-xs flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-bold transition-colors bg-emerald-950/20 px-3 py-1.5 rounded-lg border border-emerald-900/30 w-full justify-center">
                                 <ArrowRight size={14} /> Open Studio
                               </button>
                            ) : (
                              <button onClick={() => handleGenerateProcess(latestBacklog.id, epic.id, task)} disabled={!!isProcessingTask} className="text-xs flex items-center gap-1.5 text-cyber-accent hover:text-cyan-300 font-bold disabled:opacity-50 transition-colors bg-cyber-accent/10 px-3 py-1.5 rounded-lg border border-cyber-accent/20 w-full justify-center hover:bg-cyber-accent/20">
                                 {isProcessingTask === task.id ? <Loader2 size={14} className="animate-spin"/> : <BrainCircuit size={14} />} Create Process
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
          ) : (
             <DndContext onDragEnd={handleDragEnd} sensors={sensors}>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                     <DroppableColumn id="pending" title="Backlog" tasks={allTasks.filter(t => t.task.status === 'pending')} onGenerate={handleGenerateProcess} roleProfiles={state.roleProfiles} />
                     <DroppableColumn id="in-progress" title="In Progress" tasks={allTasks.filter(t => t.task.status === 'in-progress')} onGenerate={handleGenerateProcess} roleProfiles={state.roleProfiles} />
                     <DroppableColumn id="done" title="Done" tasks={allTasks.filter(t => t.task.status === 'done')} onGenerate={handleGenerateProcess} roleProfiles={state.roleProfiles} />
                 </div>
             </DndContext>
          )}
        </div>
      )}
    </div>
  );
};
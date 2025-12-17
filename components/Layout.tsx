import React, { useEffect, useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, GitMerge, BarChart3, Database, Command, RotateCcw, RotateCw, 
  Users, UserCog, Award, FileText, Search, Rocket, Download, Upload, 
  Settings, ChevronDown, BookOpen, Layers, Target, ShieldCheck 
} from 'lucide-react'; 
import { useWorkspace } from '../context/WorkspaceContext';
import { toast } from 'sonner';
import { CommandPalette } from './CommandPalette';

const NavLink: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
  const location = useLocation();
  const active = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
  
  return (
    <Link
      to={to}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 relative group ${
        active 
          ? 'text-white bg-white/10 shadow-[0_0_15px_rgba(6,182,212,0.15)] border border-white/10' 
          : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
      }`}
    >
      <span className={`transition-colors ${active ? 'text-cyber-accent' : 'text-slate-500 group-hover:text-slate-300'}`}>
        {icon}
      </span>
      <span>{label}</span>
      {active && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-[1px] bg-cyber-accent shadow-[0_0_8px_rgba(6,182,212,0.8)]"></div>}
    </Link>
  );
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, canUndo, canRedo, dispatch } = useWorkspace();
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isArtifactMenuOpen, setIsArtifactMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const artifactMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (artifactMenuRef.current && !artifactMenuRef.current.contains(event.target as Node)) {
        setIsArtifactMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
          e.preventDefault();
          setIsPaletteOpen(prev => !prev);
          return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo) {
            dispatch({ type: 'UNDO' });
            toast.info('Скасовано');
        }
      }
      if (((e.ctrlKey || e.metaKey) && e.key === 'y') || ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey)) {
        e.preventDefault();
        if (canRedo) {
            dispatch({ type: 'REDO' });
            toast.info('Повернуто');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, canUndo, canRedo]);

  const handleExport = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `turbo_backup_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Backup збережено');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json.plans) && Array.isArray(json.processes)) {
           if(confirm('Це замінить поточні дані. Продовжити?')) {
             dispatch({ type: 'SET_WORKSPACE', payload: json });
             toast.success('Дані відновлено!');
           }
        } else {
            toast.error('Невірний формат файлу');
        }
      } catch (err) {
        toast.error('Помилка читання JSON');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col h-screen bg-transparent text-slate-200 overflow-hidden font-sans">
      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />

      {/* --- TOP HEADER (Two Levels) --- */}
      <header className="shrink-0 bg-cyber-950/80 backdrop-blur-xl border-b border-white/5 flex flex-col z-50 relative shadow-2xl">
        
        {/* Level 1: Global Branding & Actions */}
        <div className="h-20 flex items-center justify-between px-8 py-3">
          
          {/* LEFT: Logo & Search */}
          <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-4 group">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyber-900 to-cyber-800 border border-cyber-accent/30 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.15)] group-hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all">
                      <Rocket className="w-6 h-6 text-cyber-accent" />
                  </div>
                  <div className="flex flex-col">
                      <h1 className="font-bold text-xl tracking-[0.1em] text-white leading-none">TURBO</h1>
                      <span className="text-xs text-slate-500 font-mono uppercase tracking-widest mt-1">Operations OS V2</span>
                  </div>
              </Link>

              <button 
                  onClick={() => setIsPaletteOpen(true)}
                  className="flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg px-4 py-2.5 text-slate-400 transition-colors group min-w-[200px]"
                  title="Search (Cmd+K)"
              >
                  <Search size={18} className="group-hover:text-cyber-accent transition-colors"/>
                  <span className="text-sm hidden lg:inline flex-1 text-left">Пошук...</span>
                  <span className="bg-black/20 px-2 py-0.5 rounded text-[10px] font-mono border border-white/5">⌘K</span>
              </button>
          </div>

          {/* RIGHT: Actions & Tools */}
          <div className="flex items-center gap-4">
              
              {/* History Controls */}
              <div className="flex items-center gap-1 bg-white/5 p-1.5 rounded-lg border border-white/5">
                  <button 
                      onClick={() => dispatch({ type: 'UNDO' })} disabled={!canUndo}
                      className={`p-1.5 rounded-md transition-all ${!canUndo ? 'text-slate-600' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}
                      title="Undo (Cmd+Z)"
                  >
                      <RotateCcw size={18}/>
                  </button>
                  <button 
                      onClick={() => dispatch({ type: 'REDO' })} disabled={!canRedo}
                      className={`p-1.5 rounded-md transition-all ${!canRedo ? 'text-slate-600' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}
                      title="Redo (Cmd+Y)"
                  >
                      <RotateCw size={18}/>
                  </button>
              </div>

              {/* Artifacts Dropdown */}
              <div className="relative" ref={artifactMenuRef}>
                  <button 
                      onClick={() => setIsArtifactMenuOpen(!isArtifactMenuOpen)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-bold transition-all ${isArtifactMenuOpen ? 'bg-cyber-accent/20 border-cyber-accent text-cyber-accent' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'}`}
                  >
                      <FileText size={18} />
                      <span className="hidden sm:inline">Артефакти</span>
                      <ChevronDown size={14} className={`transition-transform ${isArtifactMenuOpen ? 'rotate-180' : ''}`}/>
                  </button>

                  {isArtifactMenuOpen && (
                      <div className="absolute top-full right-0 mt-2 w-64 bg-cyber-900 border border-cyber-700 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 z-50">
                          <div className="px-4 py-3 bg-cyber-950/50 border-b border-white/5 text-[10px] uppercase font-bold text-slate-500">
                              Генерація Документів
                          </div>
                          <div className="p-1.5">
                              <button onClick={() => { navigate('/artifacts'); setIsArtifactMenuOpen(false); }} className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-300 text-sm transition-colors">
                                  <BookOpen size={16} className="text-blue-400"/> Операційна Книга
                              </button>
                              <button onClick={() => { navigate('/artifacts'); setIsArtifactMenuOpen(false); }} className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-300 text-sm transition-colors">
                                  <BarChart3 size={16} className="text-emerald-400"/> Пакет KPI & RACI
                              </button>
                              <button onClick={() => { navigate('/artifacts'); setIsArtifactMenuOpen(false); }} className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 text-slate-300 text-sm transition-colors">
                                  <Users size={16} className="text-amber-400"/> Звіт Capacity
                              </button>
                              <div className="h-px bg-white/5 my-1.5 mx-2"></div>
                              <button onClick={() => { navigate('/artifacts'); setIsArtifactMenuOpen(false); }} className="w-full text-center py-2 text-xs text-slate-500 hover:text-cyber-accent transition-colors">
                                  Перейти в Центр Артефактів →
                              </button>
                          </div>
                      </div>
                  )}
              </div>

              {/* Backup / Settings */}
              <div className="flex items-center gap-2">
                  <button onClick={handleExport} className="text-slate-400 hover:text-emerald-400 transition-colors p-2 rounded-lg hover:bg-white/5" title="Backup">
                      <Download size={20}/>
                  </button>
                  <button onClick={() => fileInputRef.current?.click()} className="text-slate-400 hover:text-amber-400 transition-colors p-2 rounded-lg hover:bg-white/5" title="Restore">
                      <Upload size={20}/>
                  </button>
                  <input type="file" ref={fileInputRef} onChange={handleImport} accept=".json" className="hidden" />
                  
                  <Link to="/settings" className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/5 ml-1">
                      <Settings size={20}/>
                  </Link>
              </div>

          </div>
        </div>

        {/* Level 2: Primary Navigation */}
        <div className="h-14 shrink-0 flex items-center justify-center px-6 border-t border-white/5 bg-cyber-900/50">
            <nav className="hidden md:flex items-center gap-6 bg-transparent p-0 rounded-none border-none shadow-none">
                <div className="flex items-center gap-2 px-4 border-r border-white/5">
                    <NavLink to="/" icon={<LayoutDashboard size={18} />} label="Планування" />
                    <NavLink to="/dashboard" icon={<BarChart3 size={18} />} label="Дашборд" />
                </div>
                
                <div className="flex items-center gap-2 px-4 border-r border-white/5">
                    <NavLink to="/process" icon={<GitMerge size={18} />} label="Процеси" />
                    <NavLink to="/roles" icon={<UserCog size={18} />} label="Ролі" />
                    <NavLink to="/kpi" icon={<Target size={18} />} label="KPI" />
                    <NavLink to="/matrix" icon={<ShieldCheck size={18} />} label="RACI Matrix" />
                </div>

                <div className="flex items-center gap-2 px-4">
                    <NavLink to="/people" icon={<Users size={18} />} label="Люди" />
                    <NavLink to="/competencies" icon={<Award size={18} />} label="Навички" />
                </div>
            </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative bg-cyber-950">
        <div className="flex-1 overflow-auto p-6 md:p-10 animate-in fade-in duration-500">
          <div className="max-w-[1920px] mx-auto h-full flex flex-col">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import { Search, GitMerge, Users, UserCog, BarChart3, ArrowRight, Plus, FileText, Database, LayoutDashboard } from 'lucide-react';

interface ResultItem {
    id: string;
    type: 'nav' | 'process' | 'person' | 'role' | 'action';
    title: string;
    subtitle?: string;
    icon: React.ReactNode;
    action: () => void;
    score?: number; // for sorting
}

export const CommandPalette: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const { state, dispatch } = useWorkspace();
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    // Focus input on open
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 50);
            setQuery('');
            setSelectedIndex(0);
        }
    }, [isOpen]);

    // Close on Escape
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    // Build Index
    const items: ResultItem[] = useMemo(() => {
        const list: ResultItem[] = [];

        // 1. Navigation
        list.push({ id: 'nav-home', type: 'nav', title: 'Dashboard', icon: <LayoutDashboard size={16}/>, action: () => navigate('/') });
        list.push({ id: 'nav-proc', type: 'nav', title: 'Process Studio', icon: <GitMerge size={16}/>, action: () => navigate('/process') });
        list.push({ id: 'nav-ppl', type: 'nav', title: 'People Directory', icon: <Users size={16}/>, action: () => navigate('/people') });
        list.push({ id: 'nav-roles', type: 'nav', title: 'Roles Studio', icon: <UserCog size={16}/>, action: () => navigate('/roles') });
        list.push({ id: 'nav-kpi', type: 'nav', title: 'KPI Studio', icon: <BarChart3 size={16}/>, action: () => navigate('/kpi') });
        list.push({ id: 'nav-art', type: 'nav', title: 'Artifacts', icon: <FileText size={16}/>, action: () => navigate('/artifacts') });
        list.push({ id: 'nav-set', type: 'nav', title: 'Settings', icon: <Database size={16}/>, action: () => navigate('/settings') });

        // 2. Actions
        list.push({ id: 'act-new-ppl', type: 'action', title: 'Add New Person', subtitle: 'Quick create', icon: <Plus size={16}/>, action: () => navigate('/people') }); // Simplified navigation
        list.push({ id: 'act-export', type: 'action', title: 'Export Workspace', subtitle: 'Save to JSON', icon: <Database size={16}/>, action: () => navigate('/settings') });

        // 3. Processes
        state.processes.forEach(p => {
            list.push({
                id: `proc-${p.id}`,
                type: 'process',
                title: p.name,
                subtitle: `${p.level} • ${p.passport.goal.slice(0, 30)}...`,
                icon: <GitMerge size={16} className="text-cyber-accent"/>,
                action: () => navigate('/process', { state: { selectedProcessId: p.id } })
            });
        });

        // 4. People
        state.people.forEach(p => {
            list.push({
                id: `ppl-${p.id}`,
                type: 'person',
                title: p.fullName,
                subtitle: `${p.jobTitle || 'No Title'} • ${p.status}`,
                icon: <Users size={16} className="text-emerald-400"/>,
                action: () => navigate(`/people/${p.id}`)
            });
        });

        // 5. Roles
        state.roleProfiles.forEach(r => {
            list.push({
                id: `role-${r.id}`,
                type: 'role',
                title: r.name,
                subtitle: r.category,
                icon: <UserCog size={16} className="text-amber-400"/>,
                action: () => navigate(`/roles/${r.id}`)
            });
        });

        return list;
    }, [state, navigate]);

    // Filter Items
    const filteredItems = useMemo(() => {
        if (!query) return items.slice(0, 10); // Default items
        const lowerQ = query.toLowerCase();
        return items
            .filter(item => 
                item.title.toLowerCase().includes(lowerQ) || 
                item.subtitle?.toLowerCase().includes(lowerQ)
            )
            .slice(0, 50); // Limit results
    }, [items, query]);

    // Keyboard Navigation
    useEffect(() => {
        const handleNav = (e: KeyboardEvent) => {
            if (!isOpen) return;

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(i => Math.min(i + 1, filteredItems.length - 1));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(i => Math.max(i - 1, 0));
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const item = filteredItems[selectedIndex];
                if (item) {
                    item.action();
                    onClose();
                }
            }
        };
        window.addEventListener('keydown', handleNav);
        return () => window.removeEventListener('keydown', handleNav);
    }, [isOpen, filteredItems, selectedIndex, onClose]);

    // Auto-scroll to selected
    useEffect(() => {
        if (listRef.current) {
            const selectedEl = listRef.current.children[selectedIndex] as HTMLElement;
            if (selectedEl) {
                selectedEl.scrollIntoView({ block: 'nearest' });
            }
        }
    }, [selectedIndex]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
            <div className="fixed inset-0 bg-cyber-900/80 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
            
            <div className="relative w-full max-w-xl bg-cyber-800 border border-cyber-accent/50 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center px-4 py-3 border-b border-cyber-700">
                    <Search className="text-slate-400 w-5 h-5 mr-3" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                        placeholder="Type a command or search..."
                        className="bg-transparent border-none text-white placeholder-slate-500 text-lg w-full focus:ring-0 outline-none"
                    />
                    <div className="text-[10px] text-slate-500 font-mono border border-cyber-700 px-1.5 py-0.5 rounded">ESC</div>
                </div>

                <div className="max-h-[60vh] overflow-y-auto p-2" ref={listRef}>
                    {filteredItems.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 text-sm">
                            Нічого не знайдено. Спробуй "Process" або "Create".
                        </div>
                    ) : (
                        filteredItems.map((item, idx) => (
                            <div
                                key={item.id}
                                onClick={() => { item.action(); onClose(); }}
                                onMouseEnter={() => setSelectedIndex(idx)}
                                className={`flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-colors ${
                                    idx === selectedIndex ? 'bg-cyber-accent/10 text-white' : 'text-slate-400 hover:bg-cyber-700/50'
                                }`}
                            >
                                <div className={`p-2 rounded ${idx === selectedIndex ? 'bg-cyber-accent text-cyber-900' : 'bg-cyber-900 border border-cyber-700'}`}>
                                    {item.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center">
                                        <h4 className={`font-medium text-sm truncate ${idx === selectedIndex ? 'text-cyber-accent' : 'text-slate-200'}`}>
                                            {item.title}
                                        </h4>
                                        {item.type === 'action' && <span className="text-[10px] uppercase opacity-50 font-bold tracking-wider">Action</span>}
                                    </div>
                                    {item.subtitle && <p className="text-xs opacity-60 truncate">{item.subtitle}</p>}
                                </div>
                                {idx === selectedIndex && <ArrowRight size={14} className="text-cyber-accent animate-pulse"/>}
                            </div>
                        ))
                    )}
                </div>
                
                <div className="bg-cyber-900 border-t border-cyber-700 px-4 py-2 flex justify-between items-center text-[10px] text-slate-500">
                    <span><strong>↑↓</strong> to navigate</span>
                    <span><strong>Enter</strong> to select</span>
                </div>
            </div>
        </div>
    );
};

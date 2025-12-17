import React, { useState } from 'react';
import { ProcessTreeNode } from '../services/selectors';
import { ChevronRight, ChevronDown, Globe, Layers, GitMerge, FileText, Folder, AlertCircle } from 'lucide-react';

interface ProcessTreeProps {
    nodes: ProcessTreeNode[];
    selectedId: string | null;
    onSelect: (id: string) => void;
}

const LevelIcon = ({ level }: { level: string }) => {
    switch (level) {
        case 'L0': return <Globe size={14} className="text-purple-400" />;
        case 'L1': return <Layers size={14} className="text-blue-400" />;
        case 'L2': return <GitMerge size={14} className="text-emerald-400" />;
        case 'L3': return <FileText size={14} className="text-slate-400" />;
        default: return <Folder size={14} className="text-slate-500" />;
    }
};

const ProcessTreeNodeItem: React.FC<{ 
    node: ProcessTreeNode; 
    selectedId: string | null; 
    onSelect: (id: string) => void; 
    depth: number 
}> = ({ node, selectedId, onSelect, depth }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const hasChildren = node.children && node.children.length > 0;
    const isSelected = selectedId === node.id;

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsExpanded(!isExpanded);
    };

    return (
        <div>
            <div 
                onClick={() => onSelect(node.id)}
                className={`
                    group flex items-center gap-2 py-1.5 px-2 cursor-pointer select-none transition-colors rounded relative
                    ${isSelected ? 'bg-cyber-accent/20 text-cyber-accent font-medium' : 'text-slate-400 hover:bg-cyber-800 hover:text-slate-200'}
                `}
                style={{ paddingLeft: `${depth * 12 + 8}px` }}
            >
                {/* Validation Indicator Dot */}
                <div 
                    className={`absolute left-1 w-1.5 h-1.5 rounded-full ${node.isValid ? 'bg-transparent' : 'bg-red-500'}`}
                    title={node.isValid ? "Valid" : "Invalid configuration (missing owner or passport data)"}
                />

                <div 
                    onClick={hasChildren ? handleToggle : undefined}
                    className={`p-0.5 rounded hover:bg-white/10 ${hasChildren ? 'visible' : 'invisible'}`}
                >
                    {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                </div>
                
                <LevelIcon level={node.level} />
                
                <span className={`text-sm truncate ${!node.isValid && !isSelected ? 'text-red-300/70' : ''}`}>{node.name}</span>
                <span className="text-[9px] opacity-50 ml-auto font-mono">{node.level}</span>
            </div>

            {isExpanded && hasChildren && (
                <div className="border-l border-cyber-700/50 ml-4">
                    {node.children.map(child => (
                        <ProcessTreeNodeItem 
                            key={child.id} 
                            node={child} 
                            selectedId={selectedId} 
                            onSelect={onSelect}
                            depth={depth + 1}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export const ProcessTree: React.FC<ProcessTreeProps> = ({ nodes, selectedId, onSelect }) => {
    if (nodes.length === 0) {
        return <div className="p-4 text-xs text-slate-500 italic text-center">Процесів ще немає.</div>;
    }

    return (
        <div className="flex flex-col select-none pb-4">
            {nodes.map(node => (
                <ProcessTreeNodeItem 
                    key={node.id} 
                    node={node} 
                    selectedId={selectedId} 
                    onSelect={onSelect}
                    depth={0}
                />
            ))}
        </div>
    );
};

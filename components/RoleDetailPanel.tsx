import React, { useState, useEffect } from 'react';
import { X, Pencil, Info, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
// Fix: 'Role' has been replaced by 'RoleProfile'. Import 'RoleProfile' and 'UUID'.
import { UUID, RoleProfile } from '../types';

interface RoleDetailPanelProps {
    // Fix: Use RoleProfile instead of deprecated Role
    role: RoleProfile | null;
    onClose: () => void;
    // Fix: Update onUpdate signature to reflect RoleProfile's updatable fields from this panel.
    onUpdate: (id: string, updates: Partial<Pick<RoleProfile, 'name' | 'mission' | 'color'>>) => void;
    onDelete: (id: string) => void;
    usageData: {
        // Fix: Update process_owner to process_owner_role_profile_id and use UUID.
        processes: { id: string; name: string; level: string; process_owner_role_profile_id?: UUID }[];
        tasks: { id: string; title: string; backlogId: string; epicId: string }[];
        raciEntries: { processId: string; activity: string; accountable: boolean }[];
    };
    // Fix: Use RoleProfile instead of deprecated Role
    globalRoles: RoleProfile[];
}

export const RoleDetailPanel: React.FC<RoleDetailPanelProps> = ({ role, onClose, onUpdate, onDelete, usageData, globalRoles }) => {
    // Fix: 'description' is now 'mission' in RoleProfile
    const [editName, setEditName] = useState(role?.name || '');
    const [editDescription, setEditDescription] = useState(role?.mission || '');
    const [editColor, setEditColor] = useState(role?.color || '#94a3b8');

    // Sync state when role changes
    useEffect(() => {
        if (role) {
            setEditName(role.name);
            // Fix: 'description' is now 'mission' in RoleProfile
            setEditDescription(role.mission || '');
            setEditColor(role.color || '#94a3b8');
        }
    }, [role]);

    if (!role) return null;

    const handleSave = () => {
        // Fix: 'description' is now 'mission' in RoleProfile
        onUpdate(role.id, { name: editName, mission: editDescription, color: editColor });
        toast.success('Роль оновлено ✨');
        onClose();
    };

    // Placeholder for future process owner change logic
    // Fix: Update type definition for newOwnerName to UUID, and reference process_owner_role_profile_id
    const handleProcessOwnerChange = (processId: string, newOwnerId: UUID) => {
        const newOwnerName = globalRoles.find(rp => rp.id === newOwnerId)?.name || 'Unknown';
        toast.info(`Призначено ${newOwnerName} власником процесу "${usageData.processes.find(p => p.id === processId)?.name}" (тимчасово)`);
    };

    return (
        <div className="fixed inset-0 z-50 bg-cyber-900/80 backdrop-blur-sm flex justify-end transition-opacity duration-300" onClick={onClose}>
            <div 
                className="w-full md:w-1/2 lg:w-1/3 h-full bg-cyber-800 border-l border-cyber-700 shadow-xl overflow-y-auto transform translate-x-0 transition-transform duration-300"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
            >
                <div className="p-6 border-b border-cyber-700 bg-cyber-900 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Pencil size={20} className="text-cyber-accent" />
                        Деталі Ролі: {role.name}
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Role Details Form */}
                    <div className="space-y-4">
                        <label className="block text-xs uppercase text-slate-500 mb-1">Назва Ролі</label>
                        <input 
                            type="text" 
                            value={editName} 
                            onChange={(e) => setEditName(e.target.value)} 
                            className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent"
                            disabled={role.isSystem}
                        />
                        <label className="block text-xs uppercase text-slate-500 mb-1">Опис</label>
                        <textarea 
                            value={editDescription} 
                            onChange={(e) => setEditDescription(e.target.value)} 
                            rows={3}
                            className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white text-sm focus:ring-cyber-accent focus:border-cyber-accent resize-none"
                            disabled={role.isSystem}
                        />
                        <label className="block text-xs uppercase text-slate-500 mb-1">Колір</label>
                        <input 
                            type="color" 
                            value={editColor} 
                            onChange={(e) => setEditColor(e.target.value)} 
                            className="w-full h-10 bg-cyber-900 border border-cyber-700 rounded-lg cursor-pointer"
                            disabled={role.isSystem}
                        />
                    </div>
                    
                    {/* Usage Data */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-white border-b border-cyber-700 pb-2">Використовується в:</h4>
                        {usageData.processes.length > 0 && (
                            <div className="bg-cyber-900 p-3 rounded-lg border border-cyber-700">
                                <h5 className="font-semibold text-cyber-accent mb-2 flex items-center gap-2"><Info size={14}/> Процеси ({usageData.processes.length})</h5>
                                <ul className="space-y-1 text-sm text-slate-300">
                                    {usageData.processes.map(p => (
                                        <li key={p.id} className="flex justify-between items-center">
                                            <span>{p.name} ({p.level})</span>
                                            {/* For future implementation: allow assigning process owner directly here */}
                                            {/* Fix: Use process_owner_role_profile_id for value and globalRoles for options */}
                                            {/* <select 
                                                value={p.process_owner_role_profile_id || ''} 
                                                onChange={(e) => handleProcessOwnerChange(p.id, e.target.value as UUID)}
                                                className="bg-cyber-700 text-xs rounded px-2 py-1"
                                            >
                                                <option value="">Без власника</option>
                                                {globalRoles.map(gr => <option key={gr.id} value={gr.id}>{gr.name}</option>)}
                                            </select> */}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {usageData.tasks.length > 0 && (
                            <div className="bg-cyber-900 p-3 rounded-lg border border-cyber-700">
                                <h5 className="font-semibold text-emerald-400 mb-2 flex items-center gap-2"><Info size={14}/> Задачі ({usageData.tasks.length})</h5>
                                <ul className="space-y-1 text-sm text-slate-300">
                                    {usageData.tasks.map(t => <li key={t.id}>{t.title}</li>)}
                                </ul>
                            </div>
                        )}
                        {usageData.raciEntries.length > 0 && (
                            <div className="bg-cyber-900 p-3 rounded-lg border border-cyber-700">
                                <h5 className="font-semibold text-amber-400 mb-2 flex items-center gap-2"><Info size={14}/> RACI ({usageData.raciEntries.length})</h5>
                                <ul className="space-y-1 text-sm text-slate-300">
                                    {usageData.raciEntries.map((r, idx) => <li key={idx}>{r.activity} ({r.accountable ? 'A' : 'R'})</li>)}
                                </ul>
                            </div>
                        )}
                        {(usageData.processes.length === 0 && usageData.tasks.length === 0 && usageData.raciEntries.length === 0) && (
                            <p className="text-slate-500 italic text-sm">Ця роль поки що ніде не використовується.</p>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-4 pt-4 border-t border-cyber-700">
                        {!role.isSystem && (
                            <button 
                                onClick={handleSave}
                                className="flex-1 bg-cyber-accent text-cyber-900 px-6 py-2 rounded-lg font-bold hover:bg-cyan-400 transition-colors"
                            >
                                Зберегти Зміни
                            </button>
                        )}
                        {!role.isSystem && (
                            <button 
                                onClick={() => onDelete(role.id)}
                                className="flex-1 bg-red-900/30 text-red-500 border border-red-900 px-6 py-2 rounded-lg font-bold hover:bg-red-900/50 transition-colors"
                            >
                                <Trash2 size={16} className="inline mr-2"/> Видалити Роль
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
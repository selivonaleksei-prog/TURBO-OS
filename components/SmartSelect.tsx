import React, { useState, useRef, useEffect } from 'react';
import { Plus, X, Check } from 'lucide-react';

interface Option {
    id: string;
    label: string;
    color?: string;
}

interface SmartSelectProps {
    options: Option[];
    value: string | undefined;
    onChange: (value: string) => void;
    onCreate: (name: string) => void;
    label: string;
    placeholder?: string;
    disabled?: boolean;
}

export const SmartSelect: React.FC<SmartSelectProps> = ({ 
    options, 
    value, 
    onChange, 
    onCreate, 
    label, 
    placeholder = "Select...",
    disabled = false
}) => {
    const [isCreating, setIsCreating] = useState(false);
    const [newItemName, setNewItemName] = useState('');
    const selectRef = useRef<HTMLSelectElement>(null);

    const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        if (val === '__CREATE_NEW__') {
            setIsCreating(true);
            setNewItemName('');
        } else {
            onChange(val);
        }
    };

    const handleCreateSubmit = () => {
        if (newItemName.trim()) {
            onCreate(newItemName.trim());
            setIsCreating(false);
            setNewItemName('');
        }
    };

    const handleCancel = () => {
        setIsCreating(false);
        setNewItemName('');
        if (selectRef.current) {
            selectRef.current.value = value || '';
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleCreateSubmit();
        if (e.key === 'Escape') handleCancel();
    };

    if (isCreating) {
        return (
            <div>
                <label className="text-xs uppercase text-cyber-accent font-bold block mb-1 flex justify-between">
                    {label}
                    <span className="text-[10px] normal-case opacity-70">Creating new...</span>
                </label>
                <div className="flex gap-1 animate-in fade-in zoom-in duration-200">
                    <input
                        autoFocus
                        type="text"
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type name..."
                        className="flex-1 bg-cyber-900 border border-cyber-accent rounded p-1 text-white text-sm focus:outline-none focus:ring-1 focus:ring-cyber-accent"
                    />
                    <button 
                        onClick={handleCreateSubmit}
                        disabled={!newItemName.trim()}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white p-1.5 rounded disabled:opacity-50"
                        title="Create"
                    >
                        <Check size={16} />
                    </button>
                    <button 
                        onClick={handleCancel}
                        className="bg-slate-700 hover:bg-slate-600 text-white p-1.5 rounded"
                        title="Cancel"
                    >
                        <X size={16} />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <label className="text-xs uppercase text-slate-500 block mb-1">{label}</label>
            <div className="relative">
                <select
                    ref={selectRef}
                    className="w-full bg-cyber-900 border border-cyber-700 rounded p-1 text-white text-sm focus:border-cyber-accent appearance-none"
                    value={value || ''}
                    onChange={handleSelectChange}
                    disabled={disabled}
                >
                    <option value="">{placeholder}</option>
                    {options.map(opt => (
                        <option key={opt.id} value={opt.id}>
                            {opt.label}
                        </option>
                    ))}
                    <option disabled>────────────────</option>
                    <option value="__CREATE_NEW__" className="font-bold text-cyber-accent">
                        + Create New...
                    </option>
                </select>
                {/* Custom arrow/icon to indicate functionality */}
                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                    <Plus size={12} />
                </div>
            </div>
        </div>
    );
};

import React, { useState, useMemo } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Users, Plus, Undo2, Search, BrainCircuit, Loader2, Sparkles, UserCog } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';
import { RoleProfile } from '../types'; 
import { useNavigate } from 'react-router-dom';
import { DEFAULT_ROLE_PROFILES } from '../seedRoles';
import { aiClient } from '../services/aiClient';

// --- RoleCard Component (Adapted for RoleProfile) ---
interface RoleCardProps {
    roleProfile: RoleProfile;
    onClick: (roleProfile: RoleProfile) => void;
    processCount: number;
    taskCount: number;
    raciCount: number;
}

const RoleCard: React.FC<RoleCardProps> = ({ roleProfile, onClick, processCount, taskCount, raciCount }) => (
    <div 
        onClick={() => onClick(roleProfile)}
        className="glass-panel rounded-xl p-5 cursor-pointer hover:border-cyber-accent transition-all duration-200 group relative overflow-hidden shadow-md hover:shadow-lg min-h-[160px] flex flex-col"
    >
        <div className="absolute top-0 left-0 w-1.5 h-full bg-cyber-accent/20 group-hover:bg-cyber-accent transition-colors"></div> {/* Accent bar */}
        <div className="flex items-center justify-between mb-3 pl-4">
            <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full shadow-[0_0_5px_currentColor]" style={{ backgroundColor: roleProfile.color || '#94a3b8', color: roleProfile.color || '#94a3b8' }}></div>
                <h4 className="font-bold text-xl text-white group-hover:text-cyber-accent transition-colors">{roleProfile.name}</h4>
            </div>
            {roleProfile.isSystem && <span className="text-[10px] text-slate-500 bg-cyber-900 px-2.5 py-1 rounded-full border border-cyber-700 font-bold uppercase tracking-wider">Системна</span>}
        </div>
        <p className="text-base text-slate-400 mb-4 flex-1 line-clamp-3 pl-4 leading-relaxed">{roleProfile.mission || 'Немає місії'}</p>
        <div className="flex justify-between items-center text-sm text-slate-500 border-t border-cyber-700/50 pt-3 pl-4 mt-auto">
            <span className="flex items-center gap-1">{processCount > 0 && <span className="text-slate-300 font-bold">{processCount}</span>} 📄 </span>
            <span className="flex items-center gap-1">{taskCount > 0 && <span className="text-slate-300 font-bold">{taskCount}</span>} 🚀 </span>
            <span className="flex items-center gap-1">{raciCount > 0 && <span className="text-slate-300 font-bold">{raciCount}</span>} 👥 </span>
            {(processCount === 0 && taskCount === 0 && raciCount === 0) && <span className="text-xs italic opacity-70">Не використовується</span>}
        </div>
    </div>
);

export const RolesStudio: React.FC = () => {
  const { state, dispatch } = useWorkspace();
  const navigate = useNavigate();
  const [newRoleName, setNewRoleName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isGeneratingRole, setIsGeneratingRole] = useState(false);

  // Memoize usage data to prevent recalculations on every render
  const roleUsage = useMemo(() => {
    const usageMap: { 
        [roleProfileId: string]: { 
            processes: { id: string; name: string; level: string; process_owner_role_profile_id?: string }[]; 
            tasks: { id: string; title: string; backlogId: string; epicId: string }[]; 
            raciEntries: { processId: string; activity: string; accountable: boolean }[];
        } 
    } = {};

    state.roleProfiles.forEach(rp => { 
        usageMap[rp.id] = { processes: [], tasks: [], raciEntries: [] };
    });

    state.processes.forEach(p => {
        p.passport.roleProfileIds.forEach(roleProfileId => { 
            if (usageMap[roleProfileId]) {
                usageMap[roleProfileId].processes.push({ id: p.id, name: p.name, level: p.level, process_owner_role_profile_id: p.process_owner_role_profile_id });
            }
        });
        if (p.process_owner_role_profile_id && usageMap[p.process_owner_role_profile_id]) {
            if (!usageMap[p.process_owner_role_profile_id].processes.some(pr => pr.id === p.id)) { 
                usageMap[p.process_owner_role_profile_id].processes.push({ id: p.id, name: p.name, level: p.level, process_owner_role_profile_id: p.process_owner_role_profile_id });
            }
        }
        p.flow.nodes.forEach(node => {
            if (node.data.roleProfileId && usageMap[node.data.roleProfileId]) {
                if (!usageMap[node.data.roleProfileId].processes.some(pr => pr.id === p.id)) { 
                    usageMap[node.data.roleProfileId].processes.push({ id: p.id, name: p.name, level: p.level, process_owner_role_profile_id: p.process_owner_role_profile_id });
                }
            }
        });
    });

    state.backlogs.forEach(b => {
        b.epics.forEach(e => {
            e.tasks.forEach(t => {
                if (t.ownerRoleProfileId && usageMap[t.ownerRoleProfileId]) { 
                    usageMap[t.ownerRoleProfileId].tasks.push({ id: t.id, title: t.title, backlogId: b.id, epicId: e.id });
                }
            });
        });
    });

    state.racis.forEach(r => {
        r.matrix.forEach(row => {
            if (row.roleProfileId && usageMap[row.roleProfileId]) { 
                usageMap[row.roleProfileId].raciEntries.push({ processId: r.processId, activity: row.activity, accountable: row.accountable });
            }
        });
    });

    return usageMap;
  }, [state.roleProfiles, state.processes, state.backlogs, state.racis]);


  const handleAddRoleProfile = async () => {
      if(!newRoleName.trim()) {
          toast.error('Назва ролі не може бути порожньою.');
          return;
      }
      if(state.roleProfiles.some(rp => rp.name.toLowerCase() === newRoleName.trim().toLowerCase())) {
          toast.error('Роль з такою назвою вже існує.');
          return;
      }

      setIsGeneratingRole(true);
      toast.info(`ШІ генерує деталі профілю для "${newRoleName}"...`);
      try {
        const generatedRole = await aiClient.generateRoleProfileFromText(newRoleName.trim());
        dispatch({
            type: 'ADD_ROLE_PROFILE', 
            payload: {
                ...generatedRole,
                id: uuidv4(), // Ensure new ID
                name: newRoleName.trim(), // Keep user's name
                slug: newRoleName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-*|-*$/g, ''),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                isSystem: false,
                color: generatedRole.color || '#94a3b8', // Use AI color or default
            }
        });
        setNewRoleName('');
        toast.success(`Профіль ролі "${newRoleName}" додано та заповнено AI! ✨`);
      } catch (e) {
        console.error(e);
        toast.error('Помилка генерації профілю ролі за допомогою AI. Додано базовий профіль.');
        // Fallback to manual creation if AI fails
        dispatch({
            type: 'ADD_ROLE_PROFILE', 
            payload: {
                id: uuidv4(),
                name: newRoleName.trim(),
                slug: newRoleName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-*|-*$/g, ''),
                category: 'Custom',
                mission: 'Користувацька роль без детальної місії. Оновіть профіль.',
                accountability: '', responsibilities: [], kpiFocus: [], actionsMindset: [], toolsFrameworks: [], decisionRights: [], interfaces: [], artifacts: [], cadence: [], antiPatterns: [], competencies: [],
                isSystem: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                color: '#94a3b8', 
            }
        });
        setNewRoleName('');
      } finally {
        setIsGeneratingRole(false);
      }
  };

  const handleRestoreDefaults = () => {
    if (confirm('Це видалить усі ваші власні профілі ролей та відновить стандартні. Продовжити?')) {
        dispatch({ type: 'ROLES_RESTORE_DEFAULTS' }); 
        toast.info('Відновлено профілі ролей за замовчуванням.');
    }
  };

  const filteredRoleProfiles = useMemo(() => {
    if (!searchTerm) return state.roleProfiles;
    return state.roleProfiles.filter(rp => 
      rp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rp.mission.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rp.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [state.roleProfiles, searchTerm]);


  return (
    <div className="w-full max-w-[1600px] mx-auto space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex justify-between items-center animate-in fade-in slide-in-from-top-8 duration-700">
        <div>
            <h2 className="text-4xl font-light text-white mb-2 flex items-center gap-3 tracking-tight">
                <UserCog className="text-cyber-accent" size={36} />
                Профілі <span className="font-bold text-cyber-accent">Ролей</span>
            </h2>
            <p className="text-slate-400 text-sm tracking-wide max-w-2xl mt-2">Керуй ролями та їх використанням по всій системі. Створюй деталізовані профілі для кожного актора.</p>
        </div>
        <button 
            onClick={handleRestoreDefaults}
            className="bg-slate-700 text-white px-6 py-3 rounded-xl hover:bg-slate-600 transition-colors font-bold flex items-center gap-2 shadow-lg hover:shadow-slate-500/20 transform hover:-translate-y-0.5 active:translate-y-0 text-sm"
            title="Відновити стандартні ролі"
        >
            <Undo2 size={20} /> Відновити Стандартні
        </button>
      </div>

      {/* Add New Role Section */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col md:flex-row gap-6 items-center shadow-lg relative group">
        <div className="absolute -left-12 -bottom-12 p-24 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity duration-1000">
            <Sparkles size={200} className="text-amber-400 rotate-12"/>
        </div>
        <div className="flex-1 w-full relative z-10">
            <label htmlFor="newRoleName" className="text-xs uppercase text-slate-500 mb-2 block font-bold tracking-wider">Назва нової ролі</label>
            <input 
                id="newRoleName"
                type="text" 
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                placeholder="напр., 'Data Scientist Lead' або 'Customer Support Agent'"
                className="w-full bg-cyber-900 border border-cyber-700 rounded-xl p-4 text-white text-base focus:ring-2 focus:ring-cyber-accent focus:border-cyber-accent/50 shadow-inner"
                onKeyDown={(e) => e.key === 'Enter' && handleAddRoleProfile()}
                disabled={isGeneratingRole}
            />
        </div>
        <button 
            onClick={handleAddRoleProfile}
            disabled={!newRoleName.trim() || isGeneratingRole}
            className="bg-cyber-accent text-cyber-900 px-8 py-4 rounded-xl font-bold hover:bg-cyan-400 transition-colors flex items-center gap-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0 relative z-10 text-base"
        >
            {isGeneratingRole ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
            {isGeneratingRole ? 'Генерую...' : 'Додати та Заповнити AI'}
        </button>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden shadow-lg border border-white/5">
          <div className="p-5 border-b border-cyber-700 bg-cyber-900/30 flex items-center gap-3">
              <Search size={20} className="text-slate-500 ml-2"/>
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Пошук ролей..."
                className="bg-transparent border-none text-white focus:ring-0 placeholder-slate-500 w-full text-base"
              />
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRoleProfiles.length === 0 && (
                  <div className="md:col-span-3 p-12 text-center text-slate-500 text-lg">
                      На жаль, нічого не знайдено за вашим запитом.
                  </div>
              )}
              {filteredRoleProfiles.map(roleProfile => (
                  <RoleCard 
                      key={roleProfile.id} 
                      roleProfile={roleProfile} 
                      onClick={() => navigate(`/roles/${roleProfile.id}`)} 
                      processCount={roleUsage[roleProfile.id]?.processes.length || 0}
                      taskCount={roleUsage[roleProfile.id]?.tasks.length || 0}
                      raciCount={roleUsage[roleProfile.id]?.raciEntries.length || 0}
                  />
              ))}
          </div>
      </div>
    </div>
  );
};
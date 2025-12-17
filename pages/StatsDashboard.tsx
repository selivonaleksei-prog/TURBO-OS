import React, { useMemo } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { calculateCapacity } from '../services/peopleUtils';
import { Activity, AlertTriangle, Users, GitMerge, Target, LayoutDashboard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const StatWidget = ({ title, value, subtext, icon: Icon, color, alert, delay, size = 'sm' }: any) => {
    const heightClass = size === 'lg' ? 'h-full min-h-[300px]' : 'h-full min-h-[140px]';
    const bgClass = alert ? 'bg-gradient-to-br from-red-950/40 to-cyber-900/80 border-red-500/30' : 'glass-panel hover:border-cyber-accent/30';

    return (
        <div 
            className={`${bgClass} rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden group transition-all duration-500 animate-in fade-in slide-in-from-bottom-4 shadow-lg ${heightClass}`}
            style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
        >
            <div className="flex justify-between items-start z-10">
                <div>
                    <p className="text-[10px] uppercase text-slate-500 font-bold tracking-[0.2em]">{title}</p>
                    <h3 className={`${size === 'lg' ? 'text-phi-2xl' : 'text-3xl'} font-light text-white mt-2 font-mono tracking-tighter leading-none`}>
                        {value}
                    </h3>
                </div>
                <div className={`p-3 rounded-2xl bg-gradient-to-br from-white/5 to-transparent border border-white/5 shadow-inner`}>
                    <Icon size={size === 'lg' ? 32 : 20} className={color} />
                </div>
            </div>
            <div className="mt-4 z-10">
                <p className={`text-xs ${alert ? 'text-red-400 font-bold' : 'text-slate-400'} flex items-center gap-2`}>
                    {alert && <AlertTriangle size={12} />}
                    {subtext}
                </p>
            </div>
            <div className={`absolute -top-10 -right-10 w-40 h-40 bg-${color.split('-')[1]}-500/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-${color.split('-')[1]}-500/20 transition-all duration-700`}></div>
        </div>
    );
};

export const StatsDashboard: React.FC = () => {
  const { state } = useWorkspace();
  const navigate = useNavigate();

  const healthStats = useMemo(() => {
      const totalProcesses = state.processes.length;
      const invalidProcesses = state.processes.filter(p => !p.process_owner_role_profile_id || p.passport.inputs.length === 0).length;
      const processHealth = totalProcesses > 0 ? Math.round(((totalProcesses - invalidProcesses) / totalProcesses) * 100) : 0;

      const totalPeople = state.people.length;
      let overloadedPeople = 0;
      state.people.forEach(p => {
          const cap = calculateCapacity(p, state.assignments);
          if (cap.status === 'error') overloadedPeople++;
      });

      const totalRoles = state.roleProfiles.length;
      const unusedRoles = state.roleProfiles.filter(r => r.category === 'Custom').length; // Basic logic

      const score = Math.round((processHealth + (100 - (overloadedPeople/totalPeople || 0)*100)) / 2);

      return {
          totalProcesses, invalidProcesses, processHealth,
          totalPeople, overloadedPeople,
          totalRoles, unusedRoles,
          score: isNaN(score) ? 0 : score
      };
  }, [state]);

  return (
    <div className="w-full max-w-[1600px] mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 animate-in fade-in slide-in-from-top-8 duration-700">
        <div>
            <h2 className="text-4xl font-light text-white mb-2 tracking-tight">Дашборд <span className="font-bold text-cyber-accent">Метрик</span></h2>
            <p className="text-slate-400 text-sm tracking-wide mt-2">Глобальний огляд здоров'я системи та операцій.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-6 grid-rows-2 gap-6 h-auto md:h-[400px]">
          {/* Main KPI */}
          <div className="md:col-span-4 md:row-span-2 relative group">
              <StatWidget 
                delay={0} 
                title="Оцінка Архітектури" 
                value={`${healthStats.score}%`} 
                subtext="Цілісність системи" 
                icon={Activity} 
                color={healthStats.score > 80 ? 'text-emerald-400' : healthStats.score > 50 ? 'text-amber-400' : 'text-red-400'} 
                size="lg"
              />
              <div className="absolute bottom-6 right-6 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <button onClick={() => navigate('/process')} className="bg-cyber-accent text-cyber-900 px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 hover:bg-cyan-300 transition-colors shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                      <Target size={14}/> Покращити
                  </button>
              </div>
          </div>

          {/* Secondary Stats */}
          <div className="md:col-span-2 md:row-span-1">
              <StatWidget 
                delay={150} 
                title="Процесна Гігієна" 
                value={healthStats.totalProcesses} 
                subtext={`${healthStats.invalidProcesses} потребують уваги`} 
                icon={GitMerge} 
                color="text-blue-400" 
                alert={healthStats.invalidProcesses > 0} 
              />
          </div>
          <div className="md:col-span-2 md:row-span-1">
              <StatWidget 
                delay={300} 
                title="Людський Капітал" 
                value={healthStats.totalPeople} 
                subtext={`${healthStats.overloadedPeople} перевантажені`} 
                icon={Users} 
                color="text-purple-400" 
                alert={healthStats.overloadedPeople > 0} 
              />
          </div>
      </div>
    </div>
  );
};
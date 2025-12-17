import React, { useMemo, useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { ShieldCheck, GitMerge, Filter, AlertTriangle, Download, UserCog } from 'lucide-react';
import * as XLSX from 'xlsx';
import saveAs from 'file-saver';
import { toast } from 'sonner';

export const ResponsibilityMatrix: React.FC = () => {
  const { state } = useWorkspace();
  const [filterRole, setFilterRole] = useState('');
  const [showEmptyRoles, setShowEmptyRoles] = useState(false);

  // --- 1. Prepare Data Structure ---
  const matrixData = useMemo(() => {
      // Get all unique role IDs used in any RACI
      const usedRoleIds = new Set<string>();
      state.racis.forEach(r => r.matrix.forEach(row => {
          if (row.roleProfileId) usedRoleIds.add(row.roleProfileId);
      }));

      // Filter roles based on UI selection
      let roles = state.roleProfiles.filter(r => {
          if (filterRole && !r.name.toLowerCase().includes(filterRole.toLowerCase())) return false;
          if (!showEmptyRoles && !usedRoleIds.has(r.id)) return false;
          return true;
      });

      // Prepare Rows (Grouped by Process)
      const rows = state.racis.map(raci => {
          const process = state.processes.find(p => p.id === raci.processId);
          if (!process) return null;

          return {
              processName: process.name,
              processLevel: process.level,
              activities: raci.matrix.map(mRow => ({
                  name: mRow.activity,
                  assignments: roles.reduce((acc, role) => {
                      if (mRow.roleProfileId === role.id) {
                          const codes = [];
                          if (mRow.responsible) codes.push('R');
                          if (mRow.accountable) codes.push('A');
                          if (mRow.consulted) codes.push('C');
                          if (mRow.informed) codes.push('I');
                          acc[role.id] = codes.join('/');
                      }
                      return acc;
                  }, {} as Record<string, string>)
              }))
          };
      }).filter(Boolean); // Remove nulls

      return { roles, rows };
  }, [state.racis, state.roleProfiles, state.processes, filterRole, showEmptyRoles]);

  // --- Export to Excel ---
  const handleExport = () => {
      const wb = XLSX.utils.book_new();
      const wsData = [];

      // Headers
      const headers = ['Process', 'Activity', ...matrixData.roles.map(r => r.name)];
      wsData.push(headers);

      // Body
      matrixData.rows.forEach(group => {
          if (!group) return;
          group.activities.forEach(act => {
              const row = [
                  group.processName,
                  act.name,
                  ...matrixData.roles.map(r => act.assignments[r.id] || '')
              ];
              wsData.push(row);
          });
      });

      const ws = XLSX.utils.aoa_to_sheet(wsData);
      XLSX.utils.book_append_sheet(wb, ws, "Global RACI");
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      saveAs(new Blob([wbout], { type: 'application/octet-stream' }), `Global_RACI_${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('RACI матрицю експортовано в Excel!');
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto space-y-8 pb-20 h-full flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 animate-in fade-in slide-in-from-top-8 duration-700">
        <div>
            <h2 className="text-4xl font-light text-white mb-2 flex items-center gap-3 tracking-tight">
                <ShieldCheck className="text-cyber-accent" size={36}/>
                Глобальна Матриця <span className="font-bold text-cyber-accent">Відповідальності</span>
            </h2>
            <p className="text-slate-400 text-sm tracking-wide mt-2">Зведена таблиця всіх RACI по всій компанії.</p>
        </div>
        <div className="flex items-center gap-2">
            <button 
                onClick={handleExport}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:shadow-emerald-500/20 transform hover:-translate-y-0.5 active:translate-y-0"
            >
                <Download size={18}/> Експорт в Excel
            </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-xl p-4 flex flex-wrap gap-4 items-center shadow-lg">
          <div className="flex items-center gap-2 bg-cyber-900 px-3 py-1.5 rounded-lg border border-cyber-700">
              <Filter size={14} className="text-slate-500"/>
              <input 
                type="text" 
                placeholder="Фільтр ролей..." 
                className="bg-transparent border-none text-white text-sm focus:ring-0 w-32 placeholder-slate-500"
                value={filterRole}
                onChange={e => setFilterRole(e.target.value)}
              />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer hover:text-white transition-colors">
              <input 
                type="checkbox" 
                checked={showEmptyRoles} 
                onChange={e => setShowEmptyRoles(e.target.checked)}
                className="rounded bg-cyber-900 border-cyber-700 text-cyber-accent focus:ring-cyber-accent"
              />
              Показати невикористані ролі
          </label>
      </div>

      {/* The Matrix Grid */}
      <div className="flex-1 glass-panel rounded-xl overflow-auto relative shadow-lg">
          <table className="w-full text-left border-collapse">
              <thead className="bg-cyber-800 text-slate-300 sticky top-0 z-10 shadow-md">
                  <tr>
                      <th className="p-3 border-b border-r border-cyber-700 min-w-[200px] sticky left-0 bg-cyber-800 z-20">Процес</th>
                      <th className="p-3 border-b border-r border-cyber-700 min-w-[250px] sticky left-[200px] bg-cyber-800 z-20 shadow-[4px_0_5px_-2px_rgba(0,0,0,0.3)]">Активність / Дія</th>
                      {matrixData.roles.map(role => (
                          <th key={role.id} className="p-2 border-b border-r border-cyber-700 min-w-[100px] text-center">
                              <div className="flex flex-col items-center gap-1">
                                  <div className="w-3 h-3 rounded-full shadow-[0_0_5px_currentColor]" style={{background: role.color, color: role.color}}></div>
                                  <span className="text-xs font-bold whitespace-nowrap overflow-hidden text-ellipsis max-w-[90px]" title={role.name}>
                                      {role.name}
                                  </span>
                              </div>
                          </th>
                      ))}
                  </tr>
              </thead>
              <tbody className="text-slate-300">
                  {matrixData.rows.length === 0 && (
                      <tr><td colSpan={matrixData.roles.length + 2} className="p-10 text-center text-slate-500">Дані відсутні. Створіть процеси та RACI.</td></tr>
                  )}
                  {matrixData.rows.map((group, gIdx) => (
                      <React.Fragment key={gIdx}>
                          {/* Process Header Row */}
                          <tr className="bg-cyber-800/30">
                              <td className="p-2 border-b border-r border-cyber-700 font-bold text-cyber-accent sticky left-0 bg-cyber-900/90 z-10" colSpan={1}>
                                  <span className="text-[10px] text-slate-500 mr-2 border border-cyber-700 px-1 rounded">{group?.processLevel}</span>
                                  {group?.processName}
                              </td>
                              <td className="p-2 border-b border-cyber-700 bg-cyber-900/30 sticky left-[200px]" colSpan={matrixData.roles.length + 1}></td>
                          </tr>
                          
                          {/* Activity Rows */}
                          {group?.activities.map((act, aIdx) => (
                              <tr key={`${gIdx}-${aIdx}`} className="hover:bg-cyber-800/20 transition-colors">
                                  <td className="border-b border-r border-cyber-700/50 sticky left-0 bg-cyber-900 z-10"></td>
                                  <td className="p-2 border-b border-r border-cyber-700/50 text-xs sticky left-[200px] bg-cyber-900 z-10 shadow-[4px_0_5px_-2px_rgba(0,0,0,0.3)]">
                                      {act.name}
                                  </td>
                                  {matrixData.roles.map(role => {
                                      const code = act.assignments[role.id];
                                      let cellClass = "text-slate-600"; // default empty
                                      if (code) {
                                          if (code.includes('A')) cellClass = "bg-red-900/20 text-red-400 font-bold border border-red-900/30";
                                          else if (code.includes('R')) cellClass = "bg-emerald-900/20 text-emerald-400 font-bold border border-emerald-900/30";
                                          else if (code.includes('C')) cellClass = "bg-amber-900/20 text-amber-400 border border-amber-900/30";
                                          else if (code.includes('I')) cellClass = "bg-blue-900/20 text-blue-400 border border-blue-900/30";
                                      }

                                      return (
                                          <td key={role.id} className={`p-2 border-b border-r border-cyber-700/50 text-center text-xs ${code ? cellClass : ''}`}>
                                              {code || '-'}
                                          </td>
                                      );
                                  })}
                              </tr>
                          ))}
                      </React.Fragment>
                  ))}
              </tbody>
          </table>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-6 text-xs text-slate-400 pt-2 glass-panel p-4 rounded-xl shadow-md">
          <div className="flex items-center gap-2"><span className="w-4 h-4 bg-red-900/50 rounded border border-red-900 text-red-400 flex items-center justify-center font-bold">A</span> Accountable (Власник)</div>
          <div className="flex items-center gap-2"><span className="w-4 h-4 bg-emerald-900/50 rounded border border-emerald-900 text-emerald-400 flex items-center justify-center font-bold">R</span> Responsible (Виконавець)</div>
          <div className="flex items-center gap-2"><span className="w-4 h-4 bg-amber-900/50 rounded border border-amber-900 text-amber-400 flex items-center justify-center">C</span> Consulted (Експерт)</div>
          <div className="flex items-center gap-2"><span className="w-4 h-4 bg-blue-900/50 rounded border border-blue-900 text-blue-400 flex items-center justify-center">I</span> Informed (Спостерігач)</div>
      </div>
    </div>
  );
};
import React, { useRef } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Download, Upload, Trash2, Database, FileJson } from 'lucide-react';
import { toast } from 'sonner';
import { WorkspaceData } from '../types';

export const Settings: React.FC = () => {
  const { state, dispatch } = useWorkspace();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Template Data ---
  const handleDownloadTemplate = () => {
    const templateData: WorkspaceData = {
        plans: [
            { id: "plan-001", text: "Стратегія: Захопити ринок мобільних додатків у Q4.", createdAt: new Date().toISOString() }
        ],
        backlogs: [
            {
                id: "backlog-001",
                title: "Mobile App Launch",
                createdAt: new Date().toISOString(),
                epics: [
                    {
                        id: "epic-001",
                        title: "MVP Development",
                        tasks: [
                            { id: "task-001", title: "Розробити UI Kit", description: "Створити компоненти в Figma", status: "done", ownerRoleProfileId: "role-designer" },
                            { id: "task-002", title: "API Integration", description: "Налаштувати Swagger", status: "in-progress", ownerRoleProfileId: "role-backend", linkedProcessId: "proc-001" }
                        ]
                    }
                ]
            }
        ],
        roleProfiles: [
            {
                id: "role-po", name: "Product Owner", slug: "product-owner", category: "Leadership",
                mission: "Maximizing product value", accountability: "ROI", responsibilities: ["Backlog Mgmt"], kpiFocus: ["NPS"],
                actionsMindset: [], toolsFrameworks: ["Jira"], decisionRights: ["Scope"], interfaces: [], artifacts: [], cadence: [], antiPatterns: [], competencies: [],
                createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), color: "#f59e0b"
            },
            {
                id: "role-backend", name: "Backend Engineer", slug: "backend-dev", category: "Operational",
                mission: "Build scalable APIs", accountability: "Uptime", responsibilities: ["Coding"], kpiFocus: ["Latency"],
                actionsMindset: [], toolsFrameworks: ["Node.js"], decisionRights: ["Tech Stack"], interfaces: [], artifacts: [], cadence: [], antiPatterns: [], competencies: [],
                createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), color: "#3b82f6"
            }
        ],
        processes: [
            {
                id: "proc-001", name: "API Development Cycle", level: "L3",
                process_owner_role_profile_id: "role-po",
                createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
                passport: {
                    goal: "Надійний API для клієнтів", trigger: "Jira Ticket", inputs: ["Specs"], outputs: ["Endpoints"],
                    roleProfileIds: ["role-po", "role-backend"], steps: ["Design", "Code", "Test"], controls: ["Code Review"], defects: ["Bugs"]
                },
                flow: {
                    nodes: [
                        { id: "n1", type: "start-end", data: { label: "Start", roleProfileId: "role-po" }, position: { x: 250, y: 0 } },
                        { id: "n2", type: "process", data: { label: "Write Code", roleProfileId: "role-backend" }, position: { x: 250, y: 100 } },
                        { id: "n3", type: "start-end", data: { label: "Deploy", roleProfileId: "role-backend" }, position: { x: 250, y: 200 } }
                    ],
                    edges: [
                        { id: "e1", source: "n1", target: "n2" },
                        { id: "e2", source: "n2", target: "n3" }
                    ]
                }
            }
        ],
        kpis: [
            {
                id: "kpi-set-001", processId: "proc-001", processName: "API Development Cycle",
                items: [{ id: "k1", name: "API Response Time", type: "leading", formula: "Avg ms", frequency: "Real-time", source: "Datadog" }]
            }
        ],
        racis: [
            {
                id: "raci-001", processId: "proc-001",
                matrix: [
                    { activity: "Code Review", roleProfileId: "role-backend", responsible: true, accountable: false, consulted: false, informed: false },
                    { activity: "Acceptance", roleProfileId: "role-po", responsible: false, accountable: true, consulted: false, informed: false }
                ]
            }
        ],
        people: [
            { id: "person-001", fullName: "Alice Smith", status: "active", weeklyCapacityHours: 40, roleProfileIds: ["role-backend"], createdAt: Date.now(), updatedAt: Date.now() }
        ],
        assignments: [
            { id: "assign-001", personId: "person-001", processId: "proc-001", roleProfileId: "role-backend", allocationHours: 20, createdAt: Date.now(), updatedAt: Date.now() }
        ],
        competencies: [],
        onboardings: [],
        roleCompetencyRequirements: [],
        personCompetencyAssessments: [],
        developmentPlans: []
    };

    const dataStr = JSON.stringify(templateData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `blade_runner_template.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Шаблон завантажено 👌');
  };

  // --- Export/Import/Reset Logic ---
  const handleExport = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `blade_runner_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Воркспейс експортовано. Бережи його!');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        // Basic validation check
        if (Array.isArray(json.plans) && Array.isArray(json.processes)) {
           if(confirm('Це перепише твій поточний воркспейс. Точно?')) {
             dispatch({ type: 'SET_WORKSPACE', payload: json });
             toast.success('Воркспейс відновлено. Ми вдома 🏠');
           }
        } else {
            toast.error('Файл битий або невідомий формат.');
        }
      } catch (err) {
        console.error(err);
        toast.error('Не змогли прочитати JSON');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
      if(confirm('Ти СЕРЙОЗНО? Все видалиться назавжди. Точно бахнути?')) {
          dispatch({ type: 'RESET' });
          toast.warning('Воркспейс чистий, як сльоза немовляти ✨');
      }
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div>
        <h2 className="text-4xl font-light text-white mb-2 flex items-center gap-3 tracking-tight">
            <Database className="text-cyber-accent" size={36}/>
            Налаштування <span className="font-bold text-cyber-accent">Системи</span>
        </h2>
        <p className="text-slate-400 text-sm tracking-wide mt-2">Тут твої дані. Бережи їх.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Export */}
        <div className="bg-cyber-800 border border-cyber-700 rounded-xl p-6 flex flex-col items-center text-center">
            <Download size={48} className="text-cyber-accent mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Експорт (Забрати своє)</h3>
            <p className="text-slate-400 text-sm mb-6">Збережи весь воркспейс у JSON. Про всяк випадок.</p>
            <button 
                onClick={handleExport}
                className="bg-cyber-700 hover:bg-cyber-600 text-white px-6 py-2 rounded-lg font-bold w-full transition-colors"
            >
                Завантажити JSON 📦
            </button>
        </div>

        {/* Import */}
        <div className="bg-cyber-800 border border-cyber-700 rounded-xl p-6 flex flex-col items-center text-center">
            <Upload size={48} className="text-emerald-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Імпорт (Завантажити бекап)</h3>
            <p className="text-slate-400 text-sm mb-6">Відновити з файлу. Обережно, поточні дані затруться!</p>
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="application/json" 
                className="hidden" 
            />
            <div className="flex flex-col gap-3 w-full">
                <button 
                    onClick={handleImportClick}
                    className="bg-cyber-700 hover:bg-cyber-600 text-white px-6 py-2 rounded-lg font-bold w-full transition-colors"
                >
                    Вибрати файл 📂
                </button>
                <button 
                    onClick={handleDownloadTemplate}
                    className="text-xs text-cyber-accent hover:text-white flex items-center justify-center gap-2 transition-colors py-2"
                >
                    <FileJson size={14}/> Завантажити приклад шаблону
                </button>
            </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="mt-8 border-t border-red-900/50 pt-8">
          <div className="bg-red-900/10 border border-red-900/50 rounded-xl p-6 flex items-center justify-between">
              <div>
                  <h3 className="text-red-500 font-bold mb-1">Небезпечна зона 💀</h3>
                  <p className="text-red-400/60 text-sm">Ця дія видалить всі дані. Назад шляху не буде.</p>
              </div>
              <button 
                onClick={handleReset}
                className="flex items-center gap-2 bg-red-900/30 hover:bg-red-900/50 text-red-500 border border-red-900 px-4 py-2 rounded-lg transition-colors"
              >
                  <Trash2 size={16} />
                  Скинути все до біса 💥
              </button>
          </div>
      </div>
    </div>
  );
};
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Backlog, Process, KPISet, RACI, Task, ProcessPassport, ProcessFlow, ValidationResult, ValidationIssue, RoleProfile, Competency } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { AI_MANIFESTO } from "./aiMethodology";

// --- CONFIG ---
const API_KEY = (process as any).env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY });

const MODEL_FAST = 'gemini-2.5-flash';
const MODEL_SMART = 'gemini-3-pro-preview';

// --- HELPERS ---

const cleanJson = (text: string): string => {
    return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

const safeParse = <T>(text: string, fallback: T): T => {
    try {
        return JSON.parse(cleanJson(text)) as T;
    } catch (e) {
        console.error("AI JSON Parse Error:", e, text);
        return fallback;
    }
};

// --- MOCK FALLBACKS (Simulation Mode) ---
const MOCK_IDS = { SYSTEM: uuidv4(), PO: uuidv4(), FM: uuidv4() };
const mockDelay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const mockClient = {
    generateBacklog: async (text: string): Promise<Backlog> => {
        await mockDelay(1500);
        return {
            id: uuidv4(), title: 'Беклог (Simulation)', createdAt: new Date().toISOString(),
            epics: [{ id: uuidv4(), title: 'Етап 1: Аналіз', tasks: [{ id: uuidv4(), title: 'Зібрати вимоги', description: 'Опитати стейкхолдерів', status: 'pending' }] }]
        };
    },
    generateProcess: async (task: Task): Promise<Process> => {
        await mockDelay(1500);
        const startId = uuidv4(); const endId = uuidv4(); const stepId = uuidv4();
        return {
            id: uuidv4(), name: task.title, level: 'L3', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
            process_owner_role_profile_id: MOCK_IDS.PO,
            passport: { goal: `Simulation Goal for ${task.title}`, trigger: 'Manual', inputs: ['Data'], outputs: ['Result'], roleProfileIds: [], steps: ['Do work'], controls: [], defects: [] },
            flow: {
                nodes: [
                    { id: startId, type: 'start-end', data: { label: 'Start' }, position: { x: 250, y: 0 } },
                    { id: stepId, type: 'process', data: { label: 'Execute' }, position: { x: 250, y: 100 } },
                    { id: endId, type: 'start-end', data: { label: 'End' }, position: { x: 250, y: 200 } }
                ],
                edges: [{ id: 'e1', source: startId, target: stepId }, { id: 'e2', source: stepId, target: endId }]
            }
        };
    },
    generatePassport: async (name: string): Promise<Partial<ProcessPassport>> => ({
        goal: `Optimized goal for ${name}`,
        trigger: 'System Signal',
        inputs: ['Raw Data', 'Instructions'],
        outputs: ['Finished Product', 'Report'],
        steps: ['Initialize', 'Process', 'Finalize'],
        controls: ['Quality Check'],
        defects: ['Data Loss']
    }),
    generateKpis: async (proc: Process): Promise<KPISet> => ({
        id: uuidv4(), 
        processId: proc.id, 
        processName: proc.name, 
        items: [{ id: uuidv4(), name: 'Mock KPI', type: 'leading', formula: '1+1', frequency: 'Daily', source: 'Manual' }] 
    }),
    generateRaci: async (proc: Process): Promise<RACI> => ({ id: uuidv4(), processId: proc.id, matrix: [] }),
    generateRole: async (text: string): Promise<RoleProfile> => ({ id: uuidv4(), name: `Mock Role (${text})`, slug: 'mock', category: 'Custom', mission: 'Mock Mission', accountability: 'Mock Acc', responsibilities: [], kpiFocus: [], actionsMindset: [], toolsFrameworks: [], decisionRights: [], interfaces: [], artifacts: [], cadence: [], antiPatterns: [], competencies: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isSystem: false, color: '#94a3b8' }),
    suggestCompetencies: async () => [],
    generateDevActions: async () => ['Mock Action 1', 'Mock Action 2']
};

// --- REAL AI IMPLEMENTATION (The Nexus) ---

export const aiClient = {
    
    // 1. Backlog Generation
    generateBacklogFromPlan: async (planText: string): Promise<Backlog> => {
        if (!API_KEY) return mockClient.generateBacklog(planText);

        const prompt = `
        Analyze this strategic plan: "${planText}".
        Break it down into a structured Product Backlog.
        Structure: Backlog Title -> Epics -> Tasks.
        
        Output JSON format strictly:
        {
            "title": "string",
            "epics": [
                {
                    "title": "string",
                    "tasks": [
                        { "title": "string", "description": "string" }
                    ]
                }
            ]
        }
        `;

        try {
            const response = await ai.models.generateContent({
                model: MODEL_SMART,
                contents: prompt,
                config: { responseMimeType: 'application/json', systemInstruction: AI_MANIFESTO }
            });
            
            const raw = safeParse<{title: string, epics: any[]}>(response.text || '{}', { title: 'Error', epics: [] });
            
            // Hydrate with IDs
            return {
                id: uuidv4(),
                title: raw.title,
                createdAt: new Date().toISOString(),
                epics: raw.epics.map(e => ({
                    id: uuidv4(),
                    title: e.title,
                    tasks: e.tasks.map((t: any) => ({
                        id: uuidv4(),
                        title: t.title,
                        description: t.description,
                        status: 'pending'
                    }))
                }))
            };
        } catch (e) {
            console.error(e);
            return mockClient.generateBacklog(planText);
        }
    },

    // 2. Process Generation (Complex)
    generateProcessFromTask: async (task: Task): Promise<Process> => {
        if (!API_KEY) return mockClient.generateProcess(task);

        const prompt = `
        Create a detailed Business Process (L3 level) for the task: "${task.title}".
        Context description: "${task.description || ''}".

        1. Define the Process Passport (Goal, Trigger, Inputs, Outputs, Steps).
        2. Create a visual Flowchart (Nodes and Edges).
           - Nodes must have "id", "type" ('start-end', 'process', 'decision'), "data": { "label": "string" }.
           - Edges must link node IDs.
           - Layout nodes vertically (y=0, y=100, y=200...).
        
        Output JSON format strictly:
        {
            "name": "string",
            "passport": {
                "goal": "string",
                "trigger": "string",
                "inputs": ["string"],
                "outputs": ["string"],
                "steps": ["string"],
                "controls": ["string"],
                "defects": ["string"]
            },
            "nodes": [
                { "id": "n1", "type": "start-end", "label": "Start", "y": 0 },
                { "id": "n2", "type": "process", "label": "Action", "y": 100 }
            ],
            "edges": [
                { "source": "n1", "target": "n2" }
            ]
        }
        `;

        try {
            const response = await ai.models.generateContent({
                model: MODEL_SMART,
                contents: prompt,
                config: { responseMimeType: 'application/json', systemInstruction: AI_MANIFESTO }
            });

            const raw = safeParse<any>(response.text || '{}', null);
            if (!raw) throw new Error('Failed to parse Process JSON');

            // Hydrate
            return {
                id: uuidv4(),
                name: raw.name,
                level: 'L3',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                passport: {
                    ...raw.passport,
                    roleProfileIds: [] // Will be filled by user or advanced prompt
                },
                flow: {
                    nodes: raw.nodes.map((n: any) => ({
                        id: n.id,
                        type: n.type,
                        position: { x: 250, y: n.y || 0 },
                        data: { label: n.label, duration: 15 } // default duration
                    })),
                    edges: raw.edges.map((e: any) => ({
                        id: `e-${e.source}-${e.target}`,
                        source: e.source,
                        target: e.target,
                        type: 'smoothstep'
                    }))
                }
            };
        } catch (e) {
            console.error(e);
            return mockClient.generateProcess(task);
        }
    },

    // 2.1 Fill Passport (Granular)
    fillProcessPassport: async (processName: string, currentGoal?: string): Promise<Partial<ProcessPassport>> => {
        if (!API_KEY) return mockClient.generatePassport(processName);

        const prompt = `
        Act as a Process Architect. Complete the Process Passport for the process: "${processName}".
        Context Goal (if any): "${currentGoal || ''}".

        Rules:
        1. Goal must be Value-Oriented (Outcome), not just action.
        2. Trigger must be a specific event.
        3. Inputs/Outputs must be tangible objects or data.
        4. Steps should be high-level (3-7 items).
        
        Output JSON strictly:
        {
            "goal": "string",
            "trigger": "string",
            "inputs": ["string"],
            "outputs": ["string"],
            "steps": ["string"],
            "controls": ["string"],
            "defects": ["string"]
        }
        `;

        try {
            const response = await ai.models.generateContent({
                model: MODEL_SMART,
                contents: prompt,
                config: { responseMimeType: 'application/json', systemInstruction: AI_MANIFESTO }
            });
            return safeParse<Partial<ProcessPassport>>(response.text || '{}', {});
        } catch (e) {
            return mockClient.generatePassport(processName);
        }
    },

    // 3. KPI Generation
    generateKpisFromProcess: async (proc: Process): Promise<KPISet> => {
        if (!API_KEY) return mockClient.generateKpis(proc);

        const prompt = `
        Generate 3-5 KPIs for the process "${proc.name}".
        Goal: ${proc.passport.goal}.
        Outputs: ${proc.passport.outputs.join(', ')}.

        Output JSON:
        [
            { "name": "string", "type": "leading" | "lagging", "formula": "string", "frequency": "string", "source": "string" }
        ]
        `;

        try {
            const response = await ai.models.generateContent({
                model: MODEL_FAST,
                contents: prompt,
                config: { responseMimeType: 'application/json' }
            });
            const items = safeParse<any[]>(response.text || '[]', []);
            return {
                id: uuidv4(),
                processId: proc.id,
                processName: proc.name,
                items: items.map(i => ({
                    id: uuidv4(),
                    name: i.name || 'Unknown KPI',
                    type: (['north-star', 'leading', 'lagging'].includes(i.type) ? i.type : 'leading') as 'north-star' | 'leading' | 'lagging',
                    formula: i.formula || '',
                    frequency: i.frequency || '',
                    source: i.source || ''
                }))
            };
        } catch (e) { return mockClient.generateKpis(proc); }
    },

    // 4. RACI Generation
    generateRaciFromProcess: async (proc: Process, roleProfiles: RoleProfile[]): Promise<RACI> => {
        if (!API_KEY) return mockClient.generateRaci(proc);

        // Minify context to save tokens
        const rolesContext = roleProfiles.map(r => ({ id: r.id, name: r.name, mission: r.mission }));
        const steps = proc.passport.steps.join(', ');

        const prompt = `
        Create a RACI Matrix for process "${proc.name}".
        Steps: ${steps}.
        Available Roles: ${JSON.stringify(rolesContext)}.

        Assign ONE "accountable" (A) per activity.
        Use existing Role IDs provided.

        Output JSON:
        [
            { "activity": "string", "roleId": "string (from list)", "R": boolean, "A": boolean, "C": boolean, "I": boolean }
        ]
        `;

        try {
            const response = await ai.models.generateContent({
                model: MODEL_FAST,
                contents: prompt,
                config: { responseMimeType: 'application/json' }
            });
            const rows = safeParse<any[]>(response.text || '[]', []);
            
            return {
                id: uuidv4(),
                processId: proc.id,
                matrix: rows.map(r => ({
                    roleProfileId: r.roleId,
                    activity: r.activity,
                    responsible: r.R,
                    accountable: r.A,
                    consulted: r.C,
                    informed: r.I
                }))
            };
        } catch (e) { return mockClient.generateRaci(proc); }
    },

    // 5. Role Generation
    generateRoleProfileFromText: async (text: string): Promise<RoleProfile> => {
        if (!API_KEY) return mockClient.generateRole(text);

        const prompt = `Create a professional Role Profile for: "${text}". Output JSON matching RoleProfile interface fields (mission, accountability, responsibilities[], etc.).`;

        try {
            const response = await ai.models.generateContent({
                model: MODEL_FAST,
                contents: prompt,
                config: { responseMimeType: 'application/json' }
            });
            const raw = safeParse<any>(response.text || '{}', {});
            return {
                id: uuidv4(),
                name: raw.name || text,
                slug: (raw.name || text).toLowerCase().replace(/\s+/g, '-'),
                category: 'Custom',
                mission: raw.mission || '',
                accountability: raw.accountability || '',
                responsibilities: raw.responsibilities || [],
                kpiFocus: raw.kpiFocus || [],
                actionsMindset: raw.actionsMindset || [],
                toolsFrameworks: raw.toolsFrameworks || [],
                decisionRights: raw.decisionRights || [],
                interfaces: raw.interfaces || [],
                artifacts: raw.artifacts || [],
                cadence: raw.cadence || [],
                antiPatterns: raw.antiPatterns || [],
                competencies: raw.competencies || [],
                isSystem: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                color: '#94a3b8'
            };
        } catch (e) { return mockClient.generateRole(text); }
    },

    // 6. Improve Role
    improveRoleProfile: async (role: RoleProfile): Promise<RoleProfile> => {
        if (!API_KEY) return mockClient.generateRole(role.name); // fallback to regen

        const prompt = `
        Improve this Role Profile. Make it more specific, actionable, and result-oriented.
        Current Profile: ${JSON.stringify(role)}
        Output the full updated JSON object.
        `;

        try {
            const response = await ai.models.generateContent({
                model: MODEL_SMART,
                contents: prompt,
                config: { responseMimeType: 'application/json' }
            });
            const raw = safeParse<Partial<RoleProfile>>(response.text || '{}', {});
            return { ...role, ...raw, updatedAt: new Date().toISOString() };
        } catch (e) { return role; }
    },

    // 7. Audit (Mock for now, expensive to implement fully)
    auditProcess: async (proc: Process): Promise<ValidationResult> => {
        return { score: 100, issues: [{ severity: 'info', message: 'AI Audit not enabled in MVP' }] };
    },

    // 8. Competencies
    suggestCompetenciesForRole: async (role: RoleProfile, allCompetencies: Competency[]): Promise<{competencyId: string, level: number}[]> => {
        if (!API_KEY) return mockClient.suggestCompetencies();

        const prompt = `
        Suggest 3-5 competency requirements for the role "${role.name}".
        Mission: ${role.mission}.
        Responsibilities: ${role.responsibilities.join(', ')}.
        
        Available Competencies Library:
        ${JSON.stringify(allCompetencies.map(c => ({ id: c.id, name: c.name, desc: c.description })))}

        Select ONLY from available. Assign Level 1-5.
        Output JSON: [{ "id": "string", "level": number }]
        `;

        try {
            const response = await ai.models.generateContent({
                model: MODEL_FAST,
                contents: prompt,
                config: { responseMimeType: 'application/json' }
            });
            const raw = safeParse<any[]>(response.text || '[]', []);
            return raw.map(r => ({ competencyId: r.id, level: r.level }));
        } catch (e) { return []; }
    },

    generateDevelopmentActions: async (competency: Competency, gap: number, roleContext: string): Promise<string[]> => {
        if (!API_KEY) return mockClient.generateDevActions();

        const prompt = `
        Suggest 3 specific development actions (reading, tasks, mentoring) to close a ${gap}-level gap in competency "${competency.name}".
        Context: Role "${roleContext}".
        Output JSON: ["action 1", "action 2", "action 3"]
        `;

        try {
            const response = await ai.models.generateContent({
                model: MODEL_FAST,
                contents: prompt,
                config: { responseMimeType: 'application/json' }
            });
            return safeParse<string[]>(response.text || '[]', []);
        } catch (e) { return ['Self-study', 'Mentoring']; }
    }
};
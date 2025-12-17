import React, { createContext, useContext, useReducer, useEffect, ReactNode, useState } from 'react';
import { WorkspaceData, WorkspaceHistory, Action, RoleProfile, LegacyRole, Person, RoleAssignment, OnboardingChecklist, Competency, RoleCompetencyRequirement, PersonCompetencyAssessment, DevelopmentPlan } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { get, set } from 'idb-keyval';
import { DEMO_WORKSPACE } from '../services/demoData';

// Initial State (EMPTY)
const initialWorkspace: WorkspaceData = {
  plans: [],
  backlogs: [],
  processes: [],
  kpis: [],
  racis: [],
  roleProfiles: [],
  people: [],
  assignments: [],
  onboardings: [],
  competencies: [],
  roleCompetencyRequirements: [],
  personCompetencyAssessments: [],
  developmentPlans: []
};

const initialHistory: WorkspaceHistory = {
  past: [],
  present: initialWorkspace,
  future: []
};

// Context
interface WorkspaceContextType {
  state: WorkspaceData;
  canUndo: boolean;
  canRedo: boolean;
  isLoaded: boolean;
  dispatch: React.Dispatch<Action>;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

// Reducer
function workspaceReducer(history: WorkspaceHistory, action: Action): WorkspaceHistory {
  const { past, present, future } = history;

  switch (action.type) {
    case 'UNDO':
      if (past.length === 0) return history;
      const previous = past[past.length - 1];
      const newPast = past.slice(0, past.length - 1);
      return {
        past: newPast,
        present: previous,
        future: [present, ...future]
      };

    case 'REDO':
      if (future.length === 0) return history;
      const next = future[0];
      const newFuture = future.slice(1);
      return {
        past: [...past, present],
        present: next,
        future: newFuture
      };

    case 'SET_WORKSPACE':
        return {
            past: [], // Clear history on full import
            present: action.payload,
            future: []
        };

    case 'RESET':
        return {
            past: [],
            present: initialWorkspace,
            future: []
        };
        
    // Domain Actions
    default:
      const newPresent = domainReducer(present, action);
      if (newPresent === present) return history; // No change
      return {
        past: [...past, present],
        present: newPresent,
        future: [] // Clear future on new action
      };
  }
}

function domainReducer(state: WorkspaceData, action: Action): WorkspaceData {
  switch (action.type) {
    // --- Plan & Backlog ---
    case 'ADD_PLAN':
      return {
        ...state,
        plans: [...state.plans, { id: uuidv4(), text: action.payload, createdAt: new Date().toISOString() }]
      };
    case 'ADD_BACKLOG':
      return {
        ...state,
        backlogs: [action.payload, ...state.backlogs]
      };
    case 'UPDATE_TASK_LINK':
      return {
        ...state,
        backlogs: state.backlogs.map(b => {
          if (b.id !== action.payload.backlogId) return b;
          return {
            ...b,
            epics: b.epics.map(e => {
              if (e.id !== action.payload.epicId) return e;
              return {
                ...e,
                tasks: e.tasks.map(t => {
                  if (t.id !== action.payload.taskId) return t;
                  return { ...t, linkedProcessId: action.payload.processId };
                })
              };
            })
          };
        })
      };
    case 'UPDATE_TASK_STATUS':
      return {
        ...state,
        backlogs: state.backlogs.map(b => {
          if (b.id !== action.payload.backlogId) return b;
          return {
            ...b,
            epics: b.epics.map(e => {
              if (e.id !== action.payload.epicId) return e;
              return {
                ...e,
                tasks: e.tasks.map(t => {
                  if (t.id !== action.payload.taskId) return t;
                  return { ...t, status: action.payload.status };
                })
              };
            })
          };
        })
      };
    case 'UPDATE_TASK_OWNER_ROLE_PROFILE_ID':
      return {
        ...state,
        backlogs: state.backlogs.map(b => {
          if (b.id !== action.payload.backlogId) return b;
          return {
            ...b,
            epics: b.epics.map(e => {
              if (e.id !== action.payload.epicId) return e;
              return {
                ...e,
                tasks: e.tasks.map(t => {
                  if (t.id !== action.payload.taskId) return t;
                  return { ...t, ownerRoleProfileId: action.payload.ownerRoleProfileId };
                })
              };
            })
          };
        })
      };

    // --- Processes ---
    case 'ADD_PROCESS':
      return {
        ...state,
        processes: [...state.processes, action.payload]
      };
    case 'UPDATE_PROCESS':
      return {
        ...state,
        processes: state.processes.map(p => p.id === action.payload.id ? action.payload : p)
      };

    // --- KPI & RACI ---
    case 'ADD_KPI':
      return {
        ...state,
        kpis: [...state.kpis.filter(k => k.id !== action.payload.id), action.payload]
      };
    case 'ADD_RACI':
        return {
            ...state,
            racis: [...state.racis.filter(r => r.id !== action.payload.id), action.payload]
        };
    case 'RACI_UPDATE_CELL':
        return {
            ...state,
            racis: state.racis.map(r => {
                if (r.id !== action.payload.raciId) return r;
                // Deep copy matrix
                const newMatrix = r.matrix.map((row, idx) => {
                    if (idx !== action.payload.activityIndex) return row;
                    if (row.roleProfileId !== action.payload.roleProfileId) return row;
                    
                    const updatedRow = { ...row };
                    if (action.payload.type === 'R') updatedRow.responsible = action.payload.value;
                    if (action.payload.type === 'A') updatedRow.accountable = action.payload.value;
                    if (action.payload.type === 'C') updatedRow.consulted = action.payload.value;
                    if (action.payload.type === 'I') updatedRow.informed = action.payload.value;
                    return updatedRow;
                });
                return { ...r, matrix: newMatrix };
            })
        };

    // --- Role Profiles ---
    case 'ADD_ROLE_PROFILE':
      return {
        ...state,
        roleProfiles: [...state.roleProfiles, action.payload]
      };
    case 'UPDATE_ROLE_PROFILE':
        return {
            ...state,
            roleProfiles: state.roleProfiles.map(r => 
                r.id === action.payload.id ? { ...r, ...action.payload } : r
            )
        };
    case 'DELETE_ROLE_PROFILE':
      return {
        ...state,
        roleProfiles: state.roleProfiles.filter(r => r.id !== action.payload)
      };
    case 'ROLES_RESTORE_DEFAULTS':
      return {
        ...state,
        roleProfiles: DEMO_WORKSPACE.roleProfiles, // Restore from demo data
      };

    // --- People Module ---
    case 'PEOPLE_CREATE':
        return { ...state, people: [...state.people, action.payload] };
    case 'PEOPLE_UPDATE':
        return { ...state, people: state.people.map(p => p.id === action.payload.id ? { ...p, ...action.payload } : p) };
    case 'PEOPLE_DELETE':
        return { 
            ...state, 
            people: state.people.filter(p => p.id !== action.payload),
            assignments: state.assignments.filter(a => a.personId !== action.payload),
            onboardings: state.onboardings.filter(o => o.personId !== action.payload),
            personCompetencyAssessments: state.personCompetencyAssessments.filter(a => a.personId !== action.payload),
            developmentPlans: state.developmentPlans.filter(d => d.personId !== action.payload)
        };
    
    // --- Assignments ---
    case 'ASSIGNMENT_CREATE':
        return { ...state, assignments: [...state.assignments, action.payload] };
    case 'ASSIGNMENT_UPDATE':
        return { ...state, assignments: state.assignments.map(a => a.id === action.payload.id ? { ...a, ...action.payload } : a) };
    case 'ASSIGNMENT_DELETE':
        return { ...state, assignments: state.assignments.filter(a => a.id !== action.payload) };

    // --- Onboarding ---
    case 'ONBOARDING_CREATE':
        return { ...state, onboardings: [...state.onboardings, action.payload] };
    case 'ONBOARDING_DELETE':
        return { ...state, onboardings: state.onboardings.filter(o => o.id !== action.payload) };
    case 'ONBOARDING_UPDATE_ITEM':
        return {
            ...state,
            onboardings: state.onboardings.map(o => {
                if (o.id !== action.payload.onboardingId) return o;
                return {
                    ...o,
                    items: o.items.map(item => item.id === action.payload.itemId ? { ...item, done: action.payload.done } : item),
                    updatedAt: Date.now()
                };
            })
        };
    case 'ONBOARDING_ADD_ITEM':
        return {
            ...state,
            onboardings: state.onboardings.map(o => {
                if(o.id !== action.payload.onboardingId) return o;
                return {
                    ...o,
                    items: [...o.items, action.payload.item],
                    updatedAt: Date.now()
                };
            })
        };

    // --- Competencies ---
    case 'COMPETENCY_CREATE':
        return { ...state, competencies: [...state.competencies, action.payload] };
    case 'COMPETENCY_UPDATE':
        return { ...state, competencies: state.competencies.map(c => c.id === action.payload.id ? { ...c, ...action.payload } : c) };
    case 'COMPETENCY_DELETE':
        return { ...state, competencies: state.competencies.filter(c => c.id !== action.payload) };
    case 'ROLE_REQ_SET_LEVEL':
        // Upsert logic
        const existingReqIndex = state.roleCompetencyRequirements.findIndex(r => r.roleId === action.payload.roleId && r.competencyId === action.payload.competencyId);
        if (existingReqIndex >= 0) {
            const updatedReqs = [...state.roleCompetencyRequirements];
            updatedReqs[existingReqIndex] = { 
                ...updatedReqs[existingReqIndex], 
                requiredLevel: action.payload.requiredLevel,
                notes: action.payload.notes,
                updatedAt: Date.now()
            };
            return { ...state, roleCompetencyRequirements: updatedReqs };
        } else {
            return { 
                ...state, 
                roleCompetencyRequirements: [...state.roleCompetencyRequirements, {
                    id: uuidv4(),
                    roleId: action.payload.roleId,
                    competencyId: action.payload.competencyId,
                    requiredLevel: action.payload.requiredLevel,
                    notes: action.payload.notes,
                    createdAt: Date.now(),
                    updatedAt: Date.now()
                }]
            };
        }
    case 'ROLE_REQ_REMOVE':
        return { ...state, roleCompetencyRequirements: state.roleCompetencyRequirements.filter(r => !(r.roleId === action.payload.roleId && r.competencyId === action.payload.competencyId)) };
    case 'PERSON_ASSESSMENT_SET':
        // Upsert
        const existingAssIndex = state.personCompetencyAssessments.findIndex(a => a.personId === action.payload.personId && a.competencyId === action.payload.competencyId && a.assessor === action.payload.assessor);
        if (existingAssIndex >= 0) {
            const updatedAss = [...state.personCompetencyAssessments];
            updatedAss[existingAssIndex] = { ...action.payload, updatedAt: Date.now() };
            return { ...state, personCompetencyAssessments: updatedAss };
        } else {
            return { ...state, personCompetencyAssessments: [...state.personCompetencyAssessments, action.payload] };
        }
    case 'DEVPLAN_GENERATE':
        return { 
            ...state, 
            developmentPlans: [
                ...state.developmentPlans.filter(dp => dp.personId !== action.payload.personId), // Replace existing plan for simplicity in MVP
                action.payload 
            ] 
        };
    case 'DEVPLAN_TOGGLE_ACTION':
        return {
            ...state,
            developmentPlans: state.developmentPlans.map(dp => {
                if (dp.id !== action.payload.planId) return dp;
                return {
                    ...dp,
                    items: dp.items.map(item => {
                        if (item.id !== action.payload.itemId) return item;
                        return {
                            ...item,
                            actions: item.actions.map(act => act.id === action.payload.actionId ? { ...act, done: !act.done } : act)
                        };
                    }),
                    updatedAt: Date.now()
                };
            })
        };
    case 'DEVPLAN_ADD_ACTION':
        return {
            ...state,
            developmentPlans: state.developmentPlans.map(dp => {
                if (dp.id !== action.payload.planId) return dp;
                return {
                    ...dp,
                    items: dp.items.map(item => {
                        if (item.id !== action.payload.itemId) return item;
                        return {
                            ...item,
                            actions: [...item.actions, { id: uuidv4(), title: action.payload.title, done: false }]
                        };
                    }),
                    updatedAt: Date.now()
                };
            })
        };
    case 'DEVPLAN_DELETE':
        return { ...state, developmentPlans: state.developmentPlans.filter(dp => dp.id !== action.payload) };

    default:
      return state;
  }
}

// Provider
export const WorkspaceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [history, dispatch] = useReducer(workspaceReducer, initialHistory);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from IndexedDB
  useEffect(() => {
    get('blade-runner-workspace').then((val) => {
      if (val) {
          // If data exists in DB, use it
          dispatch({ type: 'SET_WORKSPACE', payload: val });
      } else {
          // If DB is empty (first load), load full Demo Data
          dispatch({ type: 'SET_WORKSPACE', payload: DEMO_WORKSPACE });
      }
      setIsLoaded(true);
    }).catch(error => {
        console.error("Error loading workspace from IndexedDB:", error);
        // Fallback to Demo Data on error as well
        dispatch({ type: 'SET_WORKSPACE', payload: DEMO_WORKSPACE });
        setIsLoaded(true);
    });
  }, []);

  // Auto-save
  useEffect(() => {
    if (!isLoaded) return;
    const handler = setTimeout(() => {
      set('blade-runner-workspace', history.present);
    }, 1000);
    return () => clearTimeout(handler);
  }, [history.present, isLoaded]);

  return (
    <WorkspaceContext.Provider value={{
      state: history.present,
      canUndo: history.past.length > 0,
      canRedo: history.future.length > 0,
      isLoaded,
      dispatch
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return context;
};
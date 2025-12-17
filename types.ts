import type { Edge, Node } from 'reactflow';

export type UUID = string;
export type ISOString = string;

// --- Domain Models ---

/**
 * Old Role interface (for migration purposes, will be replaced by RoleProfile)
 * @deprecated
 */
export interface LegacyRole {
  id: UUID;
  name: string;
  description?: string;
  color?: string; // For UI tags
  isSystem?: boolean; // If true, cannot be deleted
}

export interface RoleProfile {
  id: UUID;
  name: string;
  slug: string; // URL-friendly identifier
  category: string; // e.g., "Leadership", "Operational", "Support"
  mission: string; // The core purpose of the role
  accountability: string; // Primary accountability statement
  responsibilities: string[]; // List of key responsibilities
  kpiFocus: string[]; // Key Performance Indicators this role impacts/owns
  actionsMindset: string[]; // Guiding principles or mindset for action
  toolsFrameworks: string[]; // Key tools or frameworks used
  decisionRights: string[]; // Key decisions this role is empowered to make
  interfaces: string[]; // Key stakeholders or roles this role interacts with
  artifacts: string[]; // Key documents or deliverables created/owned
  cadence: string[]; // Key recurring meetings or cycles
  antiPatterns: string[]; // Common pitfalls or behaviors to avoid
  competencies: string[]; // Key skills or competencies required
  defaultHourlyRate?: number; // USD per hour estimate for economic modeling
  isSystem?: boolean; // If true, cannot be deleted
  createdAt: ISOString;
  updatedAt: ISOString;
  color?: string; // For UI tags in process flow or dashboards
}

// --- People Module ---

export interface Person {
  id: UUID;
  fullName: string;
  email?: string;
  phone?: string;
  status: 'active' | 'onboarding' | 'inactive';
  functionTeam?: string; // e.g. Marketing, Operations
  jobTitle?: string;
  roleProfileIds: UUID[]; // Roles from RoleProfile library (General capability)
  weeklyCapacityHours: number; // default 40
  notes?: string;
  createdAt: number; // Unix timestamp for easier sorting
  updatedAt: number;
}

export interface RoleAssignment {
  id: UUID;
  personId: UUID;
  processId: UUID;
  roleProfileId: UUID; // Specific role in specific process
  allocationPct?: number; // 0..100
  allocationHours?: number; // Priority over pct
  startDate?: number;
  endDate?: number;
  createdAt: number;
  updatedAt: number;
}

export interface OnboardingItem {
  id: UUID;
  title: string;
  done: boolean;
  source: 'roleProfile' | 'custom';
}

export interface OnboardingChecklist {
  id: UUID;
  personId: UUID;
  roleProfileId: UUID; // Checklist is usually tied to learning a Role
  processId?: UUID; // Optional context
  items: OnboardingItem[];
  createdAt: number;
  updatedAt: number;
}

// --- Competencies Module ---

export interface Competency {
  id: UUID;
  name: string;
  slug: string;
  category?: string; // leadership/process/ops/data/communication
  description?: string;
  levelScale: 5; // fixed MVP
  levelDescriptions?: Record<1|2|3|4|5, string>; // short text
  createdAt: number;
  updatedAt: number;
}

export interface RoleCompetencyRequirement {
  id: UUID;
  roleId: UUID;
  competencyId: UUID;
  requiredLevel: 1|2|3|4|5;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface PersonCompetencyAssessment {
  id: UUID;
  personId: UUID;
  competencyId: UUID;
  assessedLevel: 1|2|3|4|5;
  assessor: 'self' | 'manager';
  evidence?: string;
  updatedAt: number;
  createdAt: number;
}

export interface DevelopmentPlanAction {
  id: UUID;
  title: string;
  done: boolean;
}

export interface DevelopmentPlanItem {
  id: UUID;
  competencyId: UUID;
  targetLevel: 1|2|3|4|5;
  actions: DevelopmentPlanAction[];
  notes?: string;
}

export interface DevelopmentPlan {
  id: UUID;
  personId: UUID;
  items: DevelopmentPlanItem[];
  createdAt: number;
  updatedAt: number;
}

export interface CompetencyRisk {
    type: 'critical' | 'warning';
    personId: string;
    personName: string;
    roleId: string;
    roleName: string;
    competencyId: string;
    competencyName: string;
    requiredLevel: number;
    actualLevel: number;
    gap: number;
}

// --- Plan & Process ---

export interface Task {
  id: UUID;
  title: string;
  description?: string;
  ownerRoleProfileId?: UUID; // Changed from ownerRole: string
  status: 'pending' | 'in-progress' | 'done';
  linkedProcessId?: UUID;
  checklist?: { id: UUID; text: string; done: boolean }[];
}

export interface Epic {
  id: UUID;
  title: string;
  tasks: Task[];
}

export interface Backlog {
  id: UUID;
  title: string;
  createdAt: ISOString;
  epics: Epic[];
}

export interface ProcessPassport {
  goal: string;
  trigger: string;
  inputs: string[];
  outputs: string[];
  roleProfileIds: UUID[]; // Changed from roles: string[]
  steps: string[]; // High level text steps
  controls: string[];
  defects: string[];
  wow?: string; // Way of Working / Notes
  // REMOVED: ownerRoleProfileId (Duplicate source of truth)
}

export interface ProcessFlow {
  nodes: Node[];
  edges: Edge[];
}

export interface Process {
  id: UUID;
  name: string;
  level: 'L0' | 'L1' | 'L2' | 'L3';
  parentId?: UUID; // For hierarchy
  process_owner_role_profile_id?: UUID; // Changed from process_owner: string
  passport: ProcessPassport;
  flow: ProcessFlow;
  createdAt: ISOString;
  updatedAt: ISOString;
}

export interface KPIItem {
  id: UUID;
  name: string;
  type: 'north-star' | 'leading' | 'lagging';
  formula: string;
  frequency: string;
  source: string;
  target?: string;
}

export interface KPISet {
  id: UUID;
  processId: UUID;
  processName: string;
  items: KPIItem[];
}

export interface RACIRow {
  roleProfileId: UUID; // Changed from role: string
  responsible: boolean;
  accountable: boolean;
  consulted: boolean;
  informed: boolean;
  activity: string;
}

export interface RACI {
  id: UUID;
  processId: UUID;
  matrix: RACIRow[];
}

// --- Artifacts Module ---

export type ArtifactTemplateId = 'operating_book' | 'kpi_raci_pack' | 'people_capacity' | 'skills_gap_pack';
export type ArtifactFormat = 'pdf' | 'docx' | 'csv';

export interface ArtifactJob {
    id: UUID;
    templateId: ArtifactTemplateId;
    status: 'idle' | 'generating' | 'done' | 'error';
    scope: {
        type: 'all' | 'process' | 'person' | 'role';
        id?: string; // optional ID if process/person/role selected
    };
    format: ArtifactFormat;
    fileName?: string;
    downloadUrl?: string;
    errorMessage?: string;
    createdAt: number;
}

// --- Validation ---

export interface ValidationIssue {
  severity: 'critical' | 'warning' | 'info';
  message: string;
  elementId?: string; // Node ID or Field Name
}

export interface ValidationResult {
  score: number; // 0-100
  issues: ValidationIssue[];
}

// --- Workspace State ---

export interface WorkspaceData {
  plans: { id: UUID; text: string; createdAt: ISOString }[];
  backlogs: Backlog[];
  processes: Process[];
  kpis: KPISet[];
  racis: RACI[];
  roleProfiles: RoleProfile[];
  
  // People Module
  people: Person[];
  assignments: RoleAssignment[];
  onboardings: OnboardingChecklist[];

  // Competencies Module
  competencies: Competency[];
  roleCompetencyRequirements: RoleCompetencyRequirement[];
  personCompetencyAssessments: PersonCompetencyAssessment[];
  developmentPlans: DevelopmentPlan[];
}

export interface WorkspaceHistory {
  past: WorkspaceData[];
  present: WorkspaceData;
  future: WorkspaceData[];
}

export type Action =
  | { type: 'SET_WORKSPACE'; payload: WorkspaceData }
  | { type: 'ADD_PLAN'; payload: string }
  | { type: 'ADD_BACKLOG'; payload: Backlog }
  | { type: 'ADD_PROCESS'; payload: Process }
  | { type: 'UPDATE_PROCESS'; payload: Process }
  | { type: 'ADD_KPI'; payload: KPISet }
  | { type: 'ADD_RACI'; payload: RACI }
  | { type: 'RACI_UPDATE_CELL'; payload: { raciId: UUID; roleProfileId: UUID; activityIndex: number; type: 'R'|'A'|'C'|'I'; value: boolean } }
  | { type: 'UPDATE_TASK_LINK'; payload: { backlogId: UUID; epicId: UUID; taskId: UUID; processId: UUID } }
  | { type: 'UPDATE_TASK_STATUS'; payload: { backlogId: UUID; epicId: UUID; taskId: UUID; status: Task['status'] } }
  | { type: 'UPDATE_TASK_OWNER_ROLE_PROFILE_ID'; payload: { backlogId: UUID; epicId: UUID; taskId: UUID; ownerRoleProfileId: UUID } }
  | { type: 'ADD_ROLE_PROFILE'; payload: RoleProfile }
  | { type: 'UPDATE_ROLE_PROFILE'; payload: Partial<RoleProfile> & { id: UUID } }
  | { type: 'DELETE_ROLE_PROFILE'; payload: UUID }
  | { type: 'ROLES_RESTORE_DEFAULTS' }
  // People Actions
  | { type: 'PEOPLE_CREATE'; payload: Person }
  | { type: 'PEOPLE_UPDATE'; payload: Partial<Person> & { id: UUID } }
  | { type: 'PEOPLE_DELETE'; payload: UUID }
  | { type: 'ASSIGNMENT_CREATE'; payload: RoleAssignment }
  | { type: 'ASSIGNMENT_UPDATE'; payload: Partial<RoleAssignment> & { id: UUID } }
  | { type: 'ASSIGNMENT_DELETE'; payload: UUID }
  | { type: 'ONBOARDING_CREATE'; payload: OnboardingChecklist }
  | { type: 'ONBOARDING_UPDATE_ITEM'; payload: { onboardingId: UUID; itemId: UUID; done: boolean } }
  | { type: 'ONBOARDING_ADD_ITEM'; payload: { onboardingId: UUID; item: OnboardingItem } }
  | { type: 'ONBOARDING_DELETE'; payload: UUID }
  // Competency Actions
  | { type: 'COMPETENCY_CREATE'; payload: Competency }
  | { type: 'COMPETENCY_UPDATE'; payload: Partial<Competency> & { id: UUID } }
  | { type: 'COMPETENCY_DELETE'; payload: UUID }
  | { type: 'ROLE_REQ_SET_LEVEL'; payload: { roleId: UUID; competencyId: UUID; requiredLevel: 1|2|3|4|5; notes?: string } }
  | { type: 'ROLE_REQ_REMOVE'; payload: { roleId: UUID; competencyId: UUID } }
  | { type: 'PERSON_ASSESSMENT_SET'; payload: PersonCompetencyAssessment }
  | { type: 'DEVPLAN_GENERATE'; payload: DevelopmentPlan }
  | { type: 'DEVPLAN_TOGGLE_ACTION'; payload: { planId: UUID; itemId: UUID; actionId: UUID } }
  | { type: 'DEVPLAN_ADD_ACTION'; payload: { planId: UUID; itemId: UUID; title: string } }
  | { type: 'DEVPLAN_DELETE'; payload: UUID }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'RESET' };
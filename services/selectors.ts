import { Process, WorkspaceData, RoleProfile } from '../types';

export interface ProcessTreeNode extends Process {
    children: ProcessTreeNode[];
    isValid: boolean; // Computed validation status
}

/**
 * Transforms a flat list of processes into a hierarchical tree based on parentId.
 * Also performs a lightweight validation check for the UI (red/green dots).
 */
export const selectProcessHierarchy = (processes: Process[], roleProfiles: RoleProfile[] = []): ProcessTreeNode[] => {
    const processMap = new Map<string, ProcessTreeNode>();
    
    // Helper to check basic validity
    const checkValidity = (p: Process): boolean => {
        // Must have an owner
        if (!p.process_owner_role_profile_id) return false;
        // Must have inputs and outputs defined in passport
        if (p.passport.inputs.length === 0 || p.passport.outputs.length === 0) return false;
        // Owner role must exist in the system (if roles provided)
        if (roleProfiles.length > 0 && !roleProfiles.find(r => r.id === p.process_owner_role_profile_id)) return false;
        
        return true;
    };

    // 1. Initialize nodes
    processes.forEach(p => {
        processMap.set(p.id, { 
            ...p, 
            children: [],
            isValid: checkValidity(p)
        });
    });

    const rootNodes: ProcessTreeNode[] = [];

    // 2. Build tree
    processes.forEach(p => {
        const node = processMap.get(p.id);
        if (!node) return;

        if (p.parentId && processMap.has(p.parentId)) {
            // Prevent self-referencing loops (basic check)
            if (p.parentId !== p.id) {
                const parent = processMap.get(p.parentId);
                parent?.children.push(node);
            } else {
                rootNodes.push(node); // Fallback if parent is self
            }
        } else {
            // No parent, or parent doesn't exist -> Root level
            rootNodes.push(node);
        }
    });

    // 3. Sort by Level logic (L0 -> L1 -> L2 -> L3) and then name
    const sortNodes = (nodes: ProcessTreeNode[]) => {
        nodes.sort((a, b) => {
            if (a.level !== b.level) return a.level.localeCompare(b.level);
            return a.name.localeCompare(b.name);
        });
        nodes.forEach(n => sortNodes(n.children));
    };

    sortNodes(rootNodes);

    return rootNodes;
};

/**
 * Calculates how many processes, tasks, and RACI entries a specific role is involved in.
 */
export const selectRoleUsageStats = (state: WorkspaceData, roleId: string) => {
    let processCount = 0;
    let taskCount = 0;
    let raciCount = 0;

    // Check Processes (Owner + Participants + Nodes)
    const processedProcessIds = new Set<string>();
    state.processes.forEach(p => {
        let isUsed = false;
        if (p.process_owner_role_profile_id === roleId) isUsed = true;
        if (p.passport.roleProfileIds.includes(roleId)) isUsed = true;
        if (p.flow.nodes.some(n => n.data.roleProfileId === roleId)) isUsed = true;

        if (isUsed && !processedProcessIds.has(p.id)) {
            processCount++;
            processedProcessIds.add(p.id);
        }
    });

    // Check Tasks
    state.backlogs.forEach(b => {
        b.epics.forEach(e => {
            e.tasks.forEach(t => {
                if (t.ownerRoleProfileId === roleId) taskCount++;
            });
        });
    });

    // Check RACI
    state.racis.forEach(r => {
        if (r.matrix.some(row => row.roleProfileId === roleId)) raciCount++;
    });

    return { processCount, taskCount, raciCount };
};

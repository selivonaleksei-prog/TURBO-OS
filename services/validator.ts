import { Process, RACI, ValidationResult, ValidationIssue, RoleProfile } from '../types';

export const validator = {
  validateProcess: (process: Process, raci?: RACI, roleProfiles?: RoleProfile[]): ValidationResult => {
    const issues: ValidationIssue[] = [];
    let score = 100;

    const deduct = (amount: number, issue: ValidationIssue) => {
      score = Math.max(0, score - amount);
      issues.push(issue);
    };

    const nodes = process.flow.nodes;
    const edges = process.flow.edges;

    // --- 1. Passport Data & Basic Structural Checks ---
    if (!process.passport.goal || process.passport.goal.length < 10) {
      deduct(10, { severity: 'warning', message: 'Мета якась мутна. Давай конкретніше.', elementId: 'goal' });
    }

    if (process.passport.inputs.length === 0) {
      deduct(10, { severity: 'critical', message: 'У процесу немає вхідних даних. З повітря робимо?', elementId: 'inputs' });
    }

    if (process.passport.outputs.length === 0) {
      deduct(10, { severity: 'critical', message: 'Немає результату (Outputs). Навіщо тоді це все?', elementId: 'outputs' });
    }

    // --- 2. Flow Integrity (Graph Structure) ---
    const startNodes = nodes.filter(n => n.type === 'start-end' && n.data.label?.toLowerCase().includes('start'));
    const endNodes = nodes.filter(n => n.type === 'start-end' && n.data.label?.toLowerCase().includes('end'));

    if (startNodes.length === 0) {
      deduct(15, { severity: 'critical', message: 'Де початок? Я не бачу вузла Start.', elementId: 'flow-start-missing' });
    } else if (startNodes.length > 1) {
      deduct(5, { severity: 'warning', message: 'Знайдено декілька вузлів Start. Це може заплутати.', elementId: 'flow-multiple-starts' });
    }

    if (endNodes.length === 0) {
      deduct(15, { severity: 'critical', message: 'Де кінець? Я не бачу вузла End.', elementId: 'flow-end-missing' });
    } else if (endNodes.length > 1) {
      deduct(5, { severity: 'warning', message: 'Знайдено декілька вузлів End. Завершуй якось однозначно.', elementId: 'flow-multiple-ends' });
    }

    // Check for "Orphans" (nodes with no incoming AND no outgoing connections)
    nodes.forEach(node => {
      const hasIncoming = edges.some(e => e.target === node.id);
      const hasOutgoing = edges.some(e => e.source === node.id);
      if (!hasIncoming && !hasOutgoing) {
        deduct(10, { severity: 'critical', message: `Вузол "${node.data.label}" висить у повітрі. Це критична помилка.`, elementId: node.id });
      }
    });

    // Check for Dead Ends (nodes with incoming but no outgoing, unless it's an End node)
    nodes.forEach(node => {
      const isEndNode = node.type === 'start-end' && node.data.label?.toLowerCase().includes('end');
      const hasIncoming = edges.some(e => e.target === node.id);
      const hasOutgoing = edges.some(e => e.source === node.id);
      if (hasIncoming && !hasOutgoing && !isEndNode) {
        deduct(8, { severity: 'warning', message: `Вузол "${node.data.label}" є глухим кутом. Після нього нічого не відбувається.`, elementId: node.id });
      }
    });

    // Check for Unreachable Nodes (nodes with outgoing but no incoming, unless it's a Start node)
    nodes.forEach(node => {
      const isStartNode = node.type === 'start-end' && node.data.label?.toLowerCase().includes('start');
      const hasIncoming = edges.some(e => e.target === node.id);
      const hasOutgoing = edges.some(e => e.source === node.id);
      if (!hasIncoming && hasOutgoing && !isStartNode) {
        deduct(8, { severity: 'warning', message: `Вузол "${node.data.label}" ніколи не буде досягнутий. Перевір логіку.`, elementId: node.id });
      }
    });

    // Decision Node Specific Checks
    nodes.filter(n => n.type === 'decision').forEach(node => {
        const outgoingEdges = edges.filter(e => e.source === node.id);
        if (outgoingEdges.length < 2) {
            deduct(10, { severity: 'critical', message: `Вузол рішення "${node.data.label}" повинен мати щонайменше 2 вихідні гілки (Так/Ні).`, elementId: node.id });
        }
    });

    // --- 3. RACI Alignment ---
    if (raci) {
        const raciValidationResult = validator.validateRaci(raci, process, roleProfiles || []);
        score -= (100 - raciValidationResult.score);
        issues.push(...raciValidationResult.issues);
    } else {
        deduct(10, { severity: 'info', message: 'RACI матриці ще немає. Згенеруй її для повної прозорості.' });
    }

    // --- 4. Global RoleProfile Alignment ---
    if (roleProfiles && roleProfiles.length > 0) {
       // Check roles in passport.roleProfileIds
       process.passport.roleProfileIds.forEach(roleProfileId => {
           if (!roleProfiles.find(rp => rp.id === roleProfileId)) {
               deduct(2, { severity: 'warning', message: `Профіль ролі (ID: ${roleProfileId.slice(0, 8)}) в паспорті процесу не знайдений в глобальній директорії ролей.`, elementId: `passport-role-${roleProfileId}` });
           }
       });

       // Check process_owner_role_profile_id (Source of Truth is now only on Process object)
       if (process.process_owner_role_profile_id) {
           if (!roleProfiles.find(rp => rp.id === process.process_owner_role_profile_id)) {
               deduct(5, { severity: 'warning', message: `Профіль власника процесу (ID: ${process.process_owner_role_profile_id.slice(0, 8)}) не знайдений в глобальній директорії ролей.`, elementId: `process-owner-${process.process_owner_role_profile_id}` });
           }
       } else {
           deduct(10, { severity: 'critical', message: 'Процес не має призначеного власника (Accountable).', elementId: 'process-owner-missing' });
       }
       
       // Check roles in flow nodes
       nodes.forEach(node => {
            if (node.data.roleProfileId && !roleProfiles.find(rp => rp.id === node.data.roleProfileId)) {
                deduct(2, { severity: 'warning', message: `Профіль ролі вузла "${node.data.label}" (ID: ${node.data.roleProfileId.slice(0, 8)}) не знайдений в глобальній директорії ролей.`, elementId: `flow-node-role-${node.data.roleProfileId}` });
            }
       });

    } else {
        if (process.passport.roleProfileIds.length > 0) {
            deduct(5, { severity: 'info', message: 'Глобальні профілі ролей не налаштовані, ролі в процесі можуть бути непослідовними.' });
        }
    }

    // --- 5. Process Hierarchy Consistency (Basic) ---
    if (process.level === 'L0' && process.parentId) {
        deduct(5, { severity: 'critical', message: 'Процес L0 не повинен мати батьківського процесу.', elementId: 'level-L0-parent' });
    } else if (process.level !== 'L0' && !process.parentId) {
        deduct(3, { severity: 'info', message: `Процес рівня ${process.level} повинен мати батьківський процес для правильної ієрархії.`, elementId: `level-${process.level}-no-parent` });
    }

    return { score: Math.max(0, score), issues };
  },

  validateRaci: (raci: RACI, process: Process, roleProfiles: RoleProfile[]): ValidationResult => {
    const issues: ValidationIssue[] = [];
    let score = 100;

    const deduct = (amount: number, issue: ValidationIssue) => {
      score = Math.max(0, score - amount);
      issues.push(issue);
    };

    // Check for Exactly One Accountable per Activity
    const activities = new Set(raci.matrix.map(r => r.activity));
    activities.forEach(activity => {
        const accountableCount = raci.matrix.filter(r => r.activity === activity && r.accountable).length;
        if (accountableCount !== 1) {
            deduct(20, { severity: 'critical', message: `Порушення RACI: Дія "${activity}" повинна мати рівно одного відповідального (A). Знайдено: ${accountableCount}.`, elementId: `raci-activity-${activity}` });
        }
    });
    
    // Check if roles used in Flow exist in RACI matrix of this process
    const flowRoleProfileIds = new Set(process.flow.nodes.map(n => n.data.roleProfileId).filter(Boolean));
    const raciRoleProfileIds = new Set(raci.matrix.map(r => r.roleProfileId));
    
    flowRoleProfileIds.forEach(roleProfileId => {
        const roleName = roleProfiles.find(rp => rp.id === roleProfileId)?.name || `ID: ${roleProfileId.slice(0, 8)}`;
        if (!raciRoleProfileIds.has(roleProfileId as string)) {
           deduct(5, { severity: 'info', message: `Роль "${roleName}" є в схемі процесу, але відсутня в RACI матриці цього процесу.`, elementId: `flow-role-${roleProfileId}` });
        }
    });

    // Check if any roleProfileId in RACI matrix is unknown (not in global roleProfiles)
    raci.matrix.map(r => r.roleProfileId).forEach(roleProfileId => {
        if (!roleProfiles.find(rp => rp.id === roleProfileId)) {
            deduct(5, { severity: 'critical', message: `Профіль ролі (ID: ${roleProfileId.slice(0, 8)}) в RACI матриці не знайдений в глобальній директорії ролей.`, elementId: `raci-role-${roleProfileId}` });
        }
    });

    return { score: Math.max(0, score), issues };
  }
};
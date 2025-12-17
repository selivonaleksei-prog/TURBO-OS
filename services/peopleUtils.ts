import { RoleProfile, OnboardingChecklist, OnboardingItem, Person, RoleAssignment } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const generateOnboardingFromRole = (role: RoleProfile, personId: string): OnboardingChecklist => {
    const items: OnboardingItem[] = [];
    const now = Date.now();

    // Base items
    items.push({ id: uuidv4(), title: 'Ознайомитись з Паспортом Процесів для цієї ролі', done: false, source: 'roleProfile' });
    items.push({ id: uuidv4(), title: 'Розібратись з KPI та метриками успіху', done: false, source: 'roleProfile' });
    items.push({ id: uuidv4(), title: 'Переглянути RACI матрицю (зони відповідальності)', done: false, source: 'roleProfile' });

    // Artifacts
    if (role.artifacts && role.artifacts.length > 0) {
        items.push({ id: uuidv4(), title: 'Вивчити ключові артефакти:', done: false, source: 'roleProfile' });
        role.artifacts.forEach(art => {
            items.push({ id: uuidv4(), title: `📂 Артефакт: ${art}`, done: false, source: 'roleProfile' });
        });
    }

    // Tools
    if (role.toolsFrameworks && role.toolsFrameworks.length > 0) {
        role.toolsFrameworks.forEach(tool => {
            items.push({ id: uuidv4(), title: `🛠 Налаштувати/Отримати доступ: ${tool}`, done: false, source: 'roleProfile' });
        });
    }

    // Interfaces
    if (role.interfaces && role.interfaces.length > 0) {
        role.interfaces.forEach(face => {
            items.push({ id: uuidv4(), title: `🤝 Знайомство (Interface): ${face}`, done: false, source: 'roleProfile' });
        });
    }

    // Cadence
    if (role.cadence && role.cadence.length > 0) {
        role.cadence.forEach(cad => {
            items.push({ id: uuidv4(), title: `📅 Додати в календар: ${cad}`, done: false, source: 'roleProfile' });
        });
    }

    return {
        id: uuidv4(),
        personId,
        roleProfileId: role.id,
        items,
        createdAt: now,
        updatedAt: now
    };
};

export const calculateCapacity = (person: Person, assignments: RoleAssignment[]) => {
    let allocatedHours = 0;
    const personAssignments = assignments.filter(a => a.personId === person.id);

    personAssignments.forEach(a => {
        if (a.allocationHours !== undefined) {
            allocatedHours += a.allocationHours;
        } else if (a.allocationPct !== undefined) {
            allocatedHours += (a.allocationPct / 100) * person.weeklyCapacityHours;
        }
    });

    const utilizationPct = (allocatedHours / person.weeklyCapacityHours) * 100;
    
    let status: 'ok' | 'warning' | 'error' = 'ok';
    if (utilizationPct > 100) status = 'error';
    else if (utilizationPct > 85) status = 'warning';

    return {
        totalCapacity: person.weeklyCapacityHours,
        allocatedHours,
        utilizationPct,
        status,
        availableHours: Math.max(0, person.weeklyCapacityHours - allocatedHours)
    };
};
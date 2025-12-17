import { Competency, RoleCompetencyRequirement, PersonCompetencyAssessment, RoleAssignment, RoleProfile, Process, Person, CompetencyRisk } from '../types';

export interface CompetencyGap {
    competencyId: string;
    requiredLevel: number;
    assessedLevel: number; // Max of self/manager
    gap: number; // required - assessed (if > 0)
}

export const computeGapsForPerson = (
    personId: string,
    assignments: RoleAssignment[],
    requirements: RoleCompetencyRequirement[],
    assessments: PersonCompetencyAssessment[]
): CompetencyGap[] => {
    
    // 1. Identify all roles the person holds
    const personRoleIds = new Set(assignments.filter(a => a.personId === personId).map(a => a.roleProfileId));

    // 2. Identify Requirements (MAX level if multiple roles require same competency)
    const requiredLevels = new Map<string, number>();
    
    requirements.forEach(req => {
        if (personRoleIds.has(req.roleId)) {
            const current = requiredLevels.get(req.competencyId) || 0;
            if (req.requiredLevel > current) {
                requiredLevels.set(req.competencyId, req.requiredLevel);
            }
        }
    });

    // 3. Identify Assessments (MAX of self or manager)
    // Helper to get max assessment for a competency
    const getActualLevel = (compId: string) => {
        const relevant = assessments.filter(a => a.personId === personId && a.competencyId === compId);
        if (relevant.length === 0) return 0;
        return Math.max(...relevant.map(a => a.assessedLevel));
    };

    // 4. Calculate Gaps
    const gaps: CompetencyGap[] = [];

    requiredLevels.forEach((reqLevel, compId) => {
        const actualLevel = getActualLevel(compId);
        if (actualLevel < reqLevel) {
            gaps.push({
                competencyId: compId,
                requiredLevel: reqLevel,
                assessedLevel: actualLevel,
                gap: reqLevel - actualLevel
            });
        }
    });

    return gaps.sort((a, b) => b.gap - a.gap); // Biggest gaps first
};

export const suggestDevActions = (competency: Competency, targetLevel: number): string[] => {
    // Determine complexity based on level
    if (targetLevel <= 2) {
        return [
            `Пройти базовий курс/читання по темі "${competency.name}"`,
            `Спостерігати за роботою ментора (Job Shadowing)`,
            `Підготувати конспект/глосарій по темі`
        ];
    } else if (targetLevel <= 4) {
        return [
            `Виконати практичне завдання під наглядом ментора`,
            `Взяти відповідальність за невеликий проект з використанням "${competency.name}"`,
            `Провести knowledge sharing сесію для команди`
        ];
    } else {
        return [
            `Стати ментором для молодших колег по темі "${competency.name}"`,
            `Розробити стандарти/методологію для компанії`,
            `Виступити на зовнішній події або написати статтю`
        ];
    }
};

/**
 * Audits a specific process to find if assigned people meet the competency requirements of their roles.
 */
export const auditProcessCompetencyRisks = (
    process: Process,
    assignments: RoleAssignment[],
    requirements: RoleCompetencyRequirement[],
    assessments: PersonCompetencyAssessment[],
    people: Person[],
    roleProfiles: RoleProfile[],
    competencies: Competency[]
): CompetencyRisk[] => {
    const risks: CompetencyRisk[] = [];

    // Identify assignments relevant to this process
    const processAssignments = assignments.filter(a => a.processId === process.id);

    // Identify unique roles used in this process (Owner + Participants)
    const involvedRoleIds = new Set<string>();
    if (process.process_owner_role_profile_id) involvedRoleIds.add(process.process_owner_role_profile_id);
    process.passport.roleProfileIds.forEach(id => involvedRoleIds.add(id));

    // Iterate over involved roles to check assigned people
    involvedRoleIds.forEach(roleId => {
        const role = roleProfiles.find(r => r.id === roleId);
        if (!role) return;

        const assignmentsForRole = processAssignments.filter(a => a.roleProfileId === roleId);
        
        // Skip check if nobody is assigned (that's a staffing issue, handled by validator, not competency audit)
        if (assignmentsForRole.length === 0) return;

        // Get requirements for this specific role
        const roleRequirements = requirements.filter(r => r.roleId === roleId);
        if (roleRequirements.length === 0) return;

        // Check each assigned person against requirements
        assignmentsForRole.forEach(assignment => {
            const person = people.find(p => p.id === assignment.personId);
            if (!person) return;

            roleRequirements.forEach(req => {
                const competency = competencies.find(c => c.id === req.competencyId);
                if (!competency) return;

                // Get person's actual level (Max of self/manager)
                const personAssessments = assessments.filter(a => a.personId === person.id && a.competencyId === req.competencyId);
                const actualLevel = personAssessments.length > 0 ? Math.max(...personAssessments.map(a => a.assessedLevel)) : 0;

                if (actualLevel < req.requiredLevel) {
                    const gap = req.requiredLevel - actualLevel;
                    risks.push({
                        type: gap >= 2 ? 'critical' : 'warning',
                        personId: person.id,
                        personName: person.fullName,
                        roleId: role.id,
                        roleName: role.name,
                        competencyId: competency.id,
                        competencyName: competency.name,
                        requiredLevel: req.requiredLevel,
                        actualLevel: actualLevel,
                        gap
                    });
                }
            });
        });
    });

    // Sort: Critical first, then by gap size
    return risks.sort((a, b) => {
        if (a.type === 'critical' && b.type !== 'critical') return -1;
        if (a.type !== 'critical' && b.type === 'critical') return 1;
        return b.gap - a.gap;
    });
};
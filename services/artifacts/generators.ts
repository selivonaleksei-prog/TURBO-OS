import { WorkspaceData, Process, ArtifactFormat, ArtifactJob } from '../../types';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, BorderStyle, HeadingLevel, WidthType } from 'docx';
import { calculateCapacity } from '../peopleUtils';
import { computeGapsForPerson } from '../competencyUtils';
import saveAs from 'file-saver';

// --- Types needed for jspdf-autotable ---
type jsPDFWithAutoTable = jsPDF & {
    autoTable: (options: any) => void;
    lastAutoTable?: { finalY: number };
}

// --- Helper Functions ---

const formatDate = () => new Date().toLocaleDateString('uk-UA');

const getRoleName = (roleId: string | undefined, workspace: WorkspaceData) => {
    if (!roleId) return 'N/A';
    return workspace.roleProfiles.find(r => r.id === roleId)?.name || 'Невідома Роль';
};

const getPersonName = (personId: string | undefined, workspace: WorkspaceData) => {
    if (!personId) return 'N/A';
    return workspace.people.find(p => p.id === personId)?.fullName || 'Невідома Людина';
};

// --- Generators ---

// 1. Operating Book Generator
export const generateOperatingBook = async (job: ArtifactJob, workspace: WorkspaceData): Promise<Blob> => {
    const processId = job.scope.id;
    const process = workspace.processes.find(p => p.id === processId);
    if (!process) throw new Error('Процес не знайдено');

    if (job.format === 'pdf') {
        const doc = new jsPDF() as jsPDFWithAutoTable;
        
        // Header
        doc.setFontSize(22);
        doc.text('Operating Book', 14, 20); // Keep English title for font safety
        doc.setFontSize(16);
        doc.setTextColor(100);
        doc.text(process.name, 14, 30); // Caution: Process name might be Cyrillic
        doc.setFontSize(10);
        doc.text(`Level: ${process.level} | ID: ${process.id.slice(0,8)}`, 14, 36);
        doc.line(14, 40, 196, 40);

        let y = 50;

        // Process Passport Table
        const passportData = [
            ['Owner', getRoleName(process.process_owner_role_profile_id, workspace)],
            ['Goal', process.passport.goal],
            ['Trigger', process.passport.trigger],
            ['Inputs', process.passport.inputs.join(', ')],
            ['Outputs', process.passport.outputs.join(', ')],
            ['Controls', process.passport.controls.join(', ')],
            ['Defects', process.passport.defects.join(', ')],
            ['Participating Roles', process.passport.roleProfileIds.map(rid => getRoleName(rid, workspace)).join(', ')]
        ];

        doc.autoTable({
            startY: y,
            head: [['Attribute', 'Description']],
            body: passportData,
            theme: 'grid',
            headStyles: { fillColor: [41, 128, 185] },
            columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } }
        });

        if (doc.lastAutoTable) {
            y = doc.lastAutoTable.finalY + 15;
        } else {
            y += 20;
        }

        // High Level Steps (Text)
        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.text('Key Steps (Text)', 14, y);
        y += 5;
        process.passport.steps.forEach((step, idx) => {
            y += 7;
            doc.setFontSize(11);
            doc.text(`${idx + 1}. ${step}`, 14, y);
        });

        y += 15;

        // Process Flow (Nodes)
        doc.setFontSize(14);
        doc.text('Detailed Flow (Nodes)', 14, y);
        y += 5;

        const nodeData = process.flow.nodes.map(n => [
            n.data.label,
            n.type,
            getRoleName(n.data.roleProfileId, workspace)
        ]);

        doc.autoTable({
            startY: y,
            head: [['Step/Node', 'Type', 'Role']],
            body: nodeData,
            theme: 'striped',
            headStyles: { fillColor: [52, 73, 94] }
        });

        return doc.output('blob');

    } else if (job.format === 'docx') {
        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({ text: `Операційна Книга: ${process.name}`, heading: HeadingLevel.HEADING_1 }),
                    new Paragraph({ text: `Згенеровано: ${formatDate()}` }),
                    new Paragraph({ text: "" }), // Spacer
                    
                    new Paragraph({ text: "Паспорт Процесу", heading: HeadingLevel.HEADING_2 }),
                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        rows: [
                            new TableRow({ children: [new TableCell({ children: [new Paragraph({text: "Власник", style: "bold"})] }), new TableCell({ children: [new Paragraph(getRoleName(process.process_owner_role_profile_id, workspace))] })] }),
                            new TableRow({ children: [new TableCell({ children: [new Paragraph({text: "Мета", style: "bold"})] }), new TableCell({ children: [new Paragraph(process.passport.goal)] })] }),
                            new TableRow({ children: [new TableCell({ children: [new Paragraph({text: "Входи", style: "bold"})] }), new TableCell({ children: [new Paragraph(process.passport.inputs.join(", "))] })] }),
                            new TableRow({ children: [new TableCell({ children: [new Paragraph({text: "Виходи", style: "bold"})] }), new TableCell({ children: [new Paragraph(process.passport.outputs.join(", "))] })] }),
                            new TableRow({ children: [new TableCell({ children: [new Paragraph({text: "Тригер", style: "bold"})] }), new TableCell({ children: [new Paragraph(process.passport.trigger)] })] }),
                        ]
                    }),
                    new Paragraph({ text: "" }),

                    new Paragraph({ text: "Потік Процесу (Кроки)", heading: HeadingLevel.HEADING_2 }),
                    ...process.flow.nodes.map(n => new Paragraph({
                        text: `• ${n.data.label} [${getRoleName(n.data.roleProfileId, workspace)}]`,
                        bullet: { level: 0 }
                    }))
                ]
            }]
        });
        return await Packer.toBlob(doc);
    }

    throw new Error('Непідтримуваний формат');
};

// 2. KPI & RACI Generator
export const generateKpiRaciPack = async (job: ArtifactJob, workspace: WorkspaceData): Promise<Blob> => {
    const processId = job.scope.id;
    const process = workspace.processes.find(p => p.id === processId);
    if (!process) throw new Error('Процес не знайдено');

    const kpiSet = workspace.kpis.find(k => k.processId === processId);
    const raci = workspace.racis.find(r => r.processId === processId);

    if (job.format === 'csv') {
        let csvContent = `KPI REPORT - ${process.name}\n`;
        csvContent += `Назва,Тип,Формула,Частота,Джерело\n`;
        kpiSet?.items.forEach(k => {
            csvContent += `"${k.name}","${k.type}","${k.formula}","${k.frequency}","${k.source}"\n`;
        });

        csvContent += `\n\nRACI MATRIX - ${process.name}\n`;
        csvContent += `Діяльність,Роль,R,A,C,I\n`;
        raci?.matrix.forEach(row => {
            const roleName = getRoleName(row.roleProfileId, workspace);
            csvContent += `"${row.activity}","${roleName}","${row.responsible ? 'X':''}","${row.accountable ? 'X':''}","${row.consulted ? 'X':''}","${row.informed ? 'X':''}"\n`;
        });

        return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    }

    if (job.format === 'pdf') {
        const doc = new jsPDF() as jsPDFWithAutoTable;
        doc.setFontSize(20);
        doc.text(`KPI & RACI Pack`, 14, 20);
        doc.setFontSize(14);
        doc.setTextColor(100);
        doc.text(process.name, 14, 30);

        let y = 40;

        // KPI Table
        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.text('KPIs', 14, y);
        y += 5;

        if (kpiSet && kpiSet.items.length > 0) {
            const kpiData = kpiSet.items.map(k => [k.name, k.type, k.formula, k.frequency, k.source]);
            doc.autoTable({
                startY: y,
                head: [['Name', 'Type', 'Formula', 'Freq', 'Source']],
                body: kpiData,
                headStyles: { fillColor: [46, 204, 113] }
            });
            if (doc.lastAutoTable) {
                y = doc.lastAutoTable.finalY + 15;
            } else {
                y += 20;
            }
        } else {
            doc.setFontSize(10);
            doc.text('KPIs not defined.', 14, y + 5);
            y += 15;
        }

        // RACI Table
        doc.setFontSize(14);
        doc.text('RACI Matrix', 14, y);
        y += 5;

        if (raci && raci.matrix.length > 0) {
            const raciData = raci.matrix.map(r => [
                r.activity,
                getRoleName(r.roleProfileId, workspace),
                r.responsible ? '●' : '',
                r.accountable ? '●' : '',
                r.consulted ? '●' : '',
                r.informed ? '●' : ''
            ]);
            doc.autoTable({
                startY: y,
                head: [['Activity', 'Role', 'R', 'A', 'C', 'I']],
                body: raciData,
                headStyles: { fillColor: [241, 196, 15] },
                styles: { halign: 'center' },
                columnStyles: { 0: { halign: 'left' }, 1: { halign: 'left' } }
            });
        } else {
            doc.setFontSize(10);
            doc.text('RACI not defined.', 14, y + 5);
        }

        return doc.output('blob');
    }

    throw new Error('Непідтримуваний формат');
};

// 3. People Capacity Generator
export const generateCapacityReport = async (job: ArtifactJob, workspace: WorkspaceData): Promise<Blob> => {
    // Filter people if scope is Process (find people assigned to that process)
    let peopleToReport = workspace.people;
    let title = "Company-wide Capacity Report";

    if (job.scope.type === 'process' && job.scope.id) {
        const assignments = workspace.assignments.filter(a => a.processId === job.scope.id);
        const personIds = new Set(assignments.map(a => a.personId));
        peopleToReport = workspace.people.filter(p => personIds.has(p.id));
        const processName = workspace.processes.find(p => p.id === job.scope.id)?.name;
        title = `Capacity Report: ${processName}`;
    }

    if (job.format === 'csv') {
        let csv = `Ім'я,Посада,Потужність (год),Зайнято (год),Утилізація (%),Статус\n`;
        peopleToReport.forEach(p => {
            const cap = calculateCapacity(p, workspace.assignments);
            csv += `"${p.fullName}","${p.jobTitle}","${cap.totalCapacity}","${cap.allocatedHours}","${cap.utilizationPct.toFixed(1)}%","${cap.status}"\n`;
        });
        return new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    }

    if (job.format === 'pdf') {
        const doc = new jsPDF() as jsPDFWithAutoTable;
        doc.setFontSize(18);
        doc.text(title, 14, 20);
        doc.setFontSize(10);
        doc.text(`Generated: ${formatDate()}`, 14, 26);

        const data = peopleToReport.map(p => {
            const cap = calculateCapacity(p, workspace.assignments);
            return [p.fullName, p.jobTitle || '-', cap.totalCapacity, cap.allocatedHours, `${cap.utilizationPct.toFixed(0)}%`, cap.status.toUpperCase()];
        });

        doc.autoTable({
            startY: 35,
            head: [['Name', 'Title', 'Cap (h)', 'Alloc (h)', 'Util %', 'Status']],
            body: data,
            didParseCell: (data: any) => {
                if (data.section === 'body' && data.column.index === 5) {
                    const status = data.cell.raw;
                    if (status === 'ERROR') data.cell.styles.textColor = [231, 76, 60];
                    if (status === 'WARNING') data.cell.styles.textColor = [243, 156, 18];
                    if (status === 'OK') data.cell.styles.textColor = [46, 204, 113];
                }
            }
        });

        return doc.output('blob');
    }

    throw new Error('Непідтримуваний формат');
};

// 4. Skills Gap Generator
export const generateSkillsGapPack = async (job: ArtifactJob, workspace: WorkspaceData): Promise<Blob> => {
    if (job.format !== 'pdf') throw new Error('Цей звіт підтримує тільки PDF');

    let peopleToReport = workspace.people;
    let title = "Company Skills Gap Analysis";

    if (job.scope.type === 'person' && job.scope.id) {
        peopleToReport = workspace.people.filter(p => p.id === job.scope.id);
        title = `Skills Profile: ${peopleToReport[0]?.fullName}`;
    }

    const doc = new jsPDF() as jsPDFWithAutoTable;
    doc.setFontSize(18);
    doc.text(title, 14, 20);
    
    let y = 30;

    for (const person of peopleToReport) {
        const gaps = computeGapsForPerson(person.id, workspace.assignments, workspace.roleCompetencyRequirements, workspace.personCompetencyAssessments);
        
        // Add new page if running out of space (rough estimation)
        if (y > 250) { doc.addPage(); y = 20; }

        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.text(`${person.fullName} (${person.jobTitle || 'No Title'})`, 14, y);
        y += 6;

        if (gaps.length === 0) {
            doc.setFontSize(10);
            doc.setTextColor(100);
            doc.text('No competency gaps identified.', 14, y);
            y += 10;
        } else {
            const gapData = gaps.map(g => {
                const compName = workspace.competencies.find(c => c.id === g.competencyId)?.name || 'Unknown';
                return [compName, `L${g.requiredLevel}`, `L${g.assessedLevel}`, `-${g.gap}`];
            });

            doc.autoTable({
                startY: y,
                head: [['Competency', 'Required', 'Actual', 'Gap']],
                body: gapData,
                theme: 'grid',
                headStyles: { fillColor: [142, 68, 173] }, // Purple for skills
                styles: { fontSize: 9 }
            });
            
            if (doc.lastAutoTable) {
                y = doc.lastAutoTable.finalY + 10;
            } else {
                y += 20;
            }
        }

        // Development Plan Check
        const plan = workspace.developmentPlans.find(dp => dp.personId === person.id);
        if (plan) {
            doc.setFontSize(10);
            doc.setTextColor(50);
            doc.text(`Active Development Plan: ${plan.items.length} focus areas.`, 14, y);
            y += 10;
        }
        
        y += 5; // Spacing between people
    }

    return doc.output('blob');
};
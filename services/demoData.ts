import { WorkspaceData } from '../types';

export const DEMO_WORKSPACE: WorkspaceData = {
  "plans": [
    {
      "id": "plan-br-ua-001",
      "text": "Стратегічний план 2026: Побудова екосистеми «Освіта + Робота». \n1. Систематизація процесів (L0-L3). \n2. Впровадження рольової моделі. \n3. Запуск вимірювання KPI. \n4. Розвиток бренду роботодавця.",
      "createdAt": "2025-12-16T12:00:00Z"
    }
  ],
  "backlogs": [
    {
      "id": "backlog-br-ua-001",
      "title": "Операційна Система (Blade Runner Demo)",
      "createdAt": "2025-12-16T12:00:00Z",
      "epics": [
        {
          "id": "epic-1",
          "title": "1. Процесна Архітектура",
          "tasks": [
            {
              "id": "t-1",
              "title": "Створити карту процесів L0-L2",
              "description": "Визначити основні ланцюжки створення цінності.",
              "status": "done",
              "ownerRoleProfileId": "role-coo"
            },
            {
              "id": "t-2",
              "title": "Описати процес Lead → TRY",
              "description": "Створити паспорт процесу та схему (flowchart).",
              "status": "done",
              "ownerRoleProfileId": "role-cmo",
              "linkedProcessId": "proc-l2-lead-to-try"
            }
          ]
        },
        {
          "id": "epic-2",
          "title": "2. Оргструктура та Ролі",
          "tasks": [
            {
              "id": "t-3",
              "title": "Затвердити профілі ролей",
              "description": "Визначити місію та відповідальність для C-level.",
              "status": "done",
              "ownerRoleProfileId": "role-coo"
            },
            {
              "id": "t-4",
              "title": "Матриця RACI для ключових процесів",
              "description": "Розподілити відповідальність (R/A/C/I).",
              "status": "done",
              "ownerRoleProfileId": "role-coo"
            }
          ]
        },
        {
          "id": "epic-3",
          "title": "3. Аналітика (KPI)",
          "tasks": [
            {
              "id": "t-5",
              "title": "Впровадити дашборд ефективності",
              "description": "North Star метрики та драйвери росту.",
              "status": "done",
              "ownerRoleProfileId": "role-coo"
            }
          ]
        },
        {
          "id": "epic-4",
          "title": "4. Команда (People)",
          "tasks": [
            {
              "id": "t-6",
              "title": "Наповнити директорію людей",
              "description": "Додати профілі співробітників та призначити на ролі.",
              "status": "done",
              "ownerRoleProfileId": "role-hr"
            }
          ]
        },
        {
          "id": "epic-5",
          "title": "5. Розвиток (L&D)",
          "tasks": [
            {
              "id": "t-7",
              "title": "Бібліотека компетенцій",
              "description": "Описати soft/hard skills.",
              "status": "done",
              "ownerRoleProfileId": "role-hr"
            },
            {
              "id": "t-8",
              "title": "Оцінка персоналу та IDP",
              "description": "Провести оцінку та створити плани розвитку.",
              "status": "in-progress",
              "ownerRoleProfileId": "role-hr"
            }
          ]
        }
      ]
    }
  ],
  "roleProfiles": [
    {
      "id": "role-ceo",
      "name": "CEO / Засновник",
      "slug": "ceo",
      "category": "Leadership",
      "mission": "Формує візію, забезпечує ресурси та стратегічні партнерства.",
      "accountability": "P&L компанії та стійке зростання",
      "responsibilities": [
        "Стратегічне планування",
        "Робота з інвесторами",
        "Ключові кадрові рішення"
      ],
      "kpiFocus": [
        "Revenue (Дохід)",
        "EBITDA",
        "Runway (місяці життя)"
      ],
      "actionsMindset": [],
      "toolsFrameworks": [
        "OKR",
        "Board pack"
      ],
      "decisionRights": [
        "Зміна стратегії",
        "Інвестиції >$10k",
        "Найм C-level"
      ],
      "interfaces": [],
      "artifacts": [],
      "cadence": [],
      "antiPatterns": [],
      "competencies": [],
      "createdAt": "2025-12-16T12:00:00Z",
      "updatedAt": "2025-12-16T12:00:00Z",
      "color": "#f59e0b"
    },
    {
      "id": "role-coo",
      "name": "COO / Операційний Директор",
      "slug": "coo",
      "category": "Operations",
      "mission": "Перетворює хаос на систему. Будує процеси L0–L3.",
      "accountability": "Стабільність та масштабованість операцій",
      "responsibilities": [
        "Дизайн процесів",
        "Впровадження SOP",
        "Операційний ритм"
      ],
      "kpiFocus": [
        "Load Factor",
        "SLA Adherence",
        "Defect Rate"
      ],
      "actionsMindset": [],
      "toolsFrameworks": [
        "BPMN",
        "RACI",
        "PDCA"
      ],
      "decisionRights": [
        "Затвердження стандартів",
        "Пріоритизація беклогу Ops"
      ],
      "interfaces": [],
      "artifacts": [],
      "cadence": [],
      "antiPatterns": [],
      "competencies": [],
      "createdAt": "2025-12-16T12:00:00Z",
      "updatedAt": "2025-12-16T12:00:00Z",
      "color": "#38bdf8"
    },
    {
      "id": "role-cmo",
      "name": "CMO / Маркетинг Директор",
      "slug": "cmo",
      "category": "Growth",
      "mission": "Забезпечує потік цільових лідів та розвиток бренду.",
      "accountability": "ROMI та кількість кваліфікованих лідів",
      "responsibilities": [
        "Маркетингова стратегія",
        "Управління бюджетом",
        "Бренд-менеджмент"
      ],
      "kpiFocus": [
        "CPL (Cost per Lead)",
        "CAC (Cost of Acquisition)",
        "Brand Awareness"
      ],
      "actionsMindset": [],
      "toolsFrameworks": [
        "Meta Ads",
        "GA4",
        "Customer Journey Map"
      ],
      "decisionRights": [
        "Розподіл медіа-бюджету",
        "Затвердження креативів"
      ],
      "interfaces": [],
      "artifacts": [],
      "cadence": [],
      "antiPatterns": [],
      "competencies": [],
      "createdAt": "2025-12-16T12:00:00Z",
      "updatedAt": "2025-12-16T12:00:00Z",
      "color": "#a78bfa"
    },
    {
      "id": "role-sales",
      "name": "Sales Manager",
      "slug": "sales",
      "category": "Growth",
      "mission": "Конвертує інтерес клієнта в підписаний контракт.",
      "accountability": "Виконання плану продажів",
      "responsibilities": [
        "Кваліфікація лідів",
        "Проведення переговорів",
        "Закриття угод"
      ],
      "kpiFocus": [
        "Conversion Rate",
        "Avg Check",
        "Sales Cycle Length"
      ],
      "actionsMindset": [],
      "toolsFrameworks": [
        "CRM",
        "Scripts"
      ],
      "decisionRights": [
        "Знижки в межах політики"
      ],
      "interfaces": [],
      "artifacts": [],
      "cadence": [],
      "antiPatterns": [],
      "competencies": [],
      "createdAt": "2025-12-16T12:00:00Z",
      "updatedAt": "2025-12-16T12:00:00Z",
      "color": "#34d399"
    },
    {
      "id": "role-head-academy",
      "name": "Head of Academy",
      "slug": "head-academy",
      "category": "Academy",
      "mission": "Забезпечує якість освітнього продукту та успішність студентів.",
      "accountability": "NPS студентів та % працевлаштування",
      "responsibilities": [
        "Розробка програм",
        "Управління викладачами",
        "Контроль якості навчання"
      ],
      "kpiFocus": [
        "Completion Rate",
        "NPS",
        "Exam Pass Rate"
      ],
      "actionsMindset": [],
      "toolsFrameworks": [
        "LMS",
        "Instructional Design"
      ],
      "decisionRights": [
        "Методологія навчання",
        "Атестація викладачів"
      ],
      "interfaces": [],
      "artifacts": [],
      "cadence": [],
      "antiPatterns": [],
      "competencies": [],
      "createdAt": "2025-12-16T12:00:00Z",
      "updatedAt": "2025-12-16T12:00:00Z",
      "color": "#60a5fa"
    },
    {
      "id": "role-cc-lead",
      "name": "Кар'єрний Консультант (HR)",
      "slug": "career-lead",
      "category": "People",
      "mission": "Допомагає випускникам знайти роботу, а команді — таланти.",
      "accountability": "Швидкість закриття вакансій та працевлаштування випускників",
      "responsibilities": [
        "Партнерства з роботодавцями",
        "Кар'єрні консультації",
        "Внутрішній рекрутинг"
      ],
      "kpiFocus": [
        "Time to Hire",
        "Placement Rate"
      ],
      "actionsMindset": [],
      "toolsFrameworks": [
        "ATS",
        "LinkedIn"
      ],
      "decisionRights": [
        "Рекомендація кандидатів"
      ],
      "interfaces": [],
      "artifacts": [],
      "cadence": [],
      "antiPatterns": [],
      "competencies": [],
      "createdAt": "2025-12-16T12:00:00Z",
      "updatedAt": "2025-12-16T12:00:00Z",
      "color": "#f43f5e"
    }
  ],
  "processes": [
    {
      "id": "proc-l0-ecosystem",
      "name": "Ecosystem: Бізнес як Система",
      "level": "L0",
      "process_owner_role_profile_id": "role-ceo",
      "createdAt": "2025-12-16T12:00:00Z",
      "updatedAt": "2025-12-16T12:00:00Z",
      "passport": {
        "goal": "Забезпечити сталий розвиток бізнесу та прибутковість.",
        "trigger": "Стратегічна сесія / Річний план",
        "inputs": [
          "Ринкові тренди",
          "Капітал",
          "Команда"
        ],
        "outputs": [
          "Прибуток",
          "Задоволені клієнти",
          "Сильний бренд"
        ],
        "roleProfileIds": [
          "role-coo",
          "role-cmo",
          "role-head-academy",
          "role-cc-lead",
          "role-sales"
        ],
        "steps": [
          "Стратегування",
          "Виконання (Execution)",
          "Аналіз результатів (Review)"
        ],
        "controls": [
          "P&L Звіт",
          "QBR (Quarterly Business Review)"
        ],
        "defects": [
          "Касовий розрив",
          "Втрата частки ринку"
        ],
        "wow": "Інновації та швидкість"
      },
      "flow": {
        "nodes": [
          {
            "id": "proc-l0-ecosystem-n1",
            "type": "start-end",
            "data": {
              "label": "Стратегія",
              "roleProfileId": "role-ceo"
            },
            "position": {
              "x": 250,
              "y": 0
            }
          },
          {
            "id": "proc-l0-ecosystem-n2",
            "type": "process",
            "data": {
              "label": "Операційне управління",
              "roleProfileId": "role-coo"
            },
            "position": {
              "x": 250,
              "y": 120
            }
          },
          {
            "id": "proc-l0-ecosystem-n3",
            "type": "start-end",
            "data": {
              "label": "Результат",
              "roleProfileId": "role-ceo"
            },
            "position": {
              "x": 250,
              "y": 240
            }
          }
        ],
        "edges": [
          {
            "id": "proc-l0-ecosystem-e1",
            "source": "proc-l0-ecosystem-n1",
            "target": "proc-l0-ecosystem-n2"
          },
          {
            "id": "proc-l0-ecosystem-e2",
            "source": "proc-l0-ecosystem-n2",
            "target": "proc-l0-ecosystem-n3"
          }
        ]
      }
    },
    {
      "id": "proc-l1-academy",
      "name": "Value Stream: Академія (Навчання)",
      "level": "L1",
      "parentId": "proc-l0-ecosystem",
      "process_owner_role_profile_id": "role-head-academy",
      "createdAt": "2025-12-16T12:00:00Z",
      "updatedAt": "2025-12-16T12:00:00Z",
      "passport": {
        "goal": "Надати студентам актуальні навички для працевлаштування.",
        "trigger": "Старт набору групи",
        "inputs": [
          "Абітурієнти",
          "Навчальна програма",
          "Платформа LMS"
        ],
        "outputs": [
          "Сертифіковані випускники",
          "Портфоліо проєктів"
        ],
        "roleProfileIds": [
          "role-head-academy",
          "role-sales",
          "role-cmo"
        ],
        "steps": [
          "Залучення (Marketing)",
          "Продаж (Sales)",
          "Навчання (Delivery)",
          "Сертифікація"
        ],
        "controls": [
          "Журнал відвідування",
          "Оцінки за проєкти"
        ],
        "defects": [
          "Відсів студентів (Churn)",
          "Низький NPS"
        ],
        "wow": "Практика > Теорії"
      },
      "flow": {
        "nodes": [
          {
            "id": "proc-l1-academy-n1",
            "type": "start-end",
            "data": {
              "label": "Старт набору",
              "roleProfileId": "role-head-academy"
            },
            "position": {
              "x": 250,
              "y": 0
            }
          },
          {
            "id": "proc-l1-academy-n2",
            "type": "process",
            "data": {
              "label": "Навчальний процес",
              "roleProfileId": "role-head-academy"
            },
            "position": {
              "x": 250,
              "y": 120
            }
          },
          {
            "id": "proc-l1-academy-n3",
            "type": "start-end",
            "data": {
              "label": "Випуск",
              "roleProfileId": "role-head-academy"
            },
            "position": {
              "x": 250,
              "y": 240
            }
          }
        ],
        "edges": [
          {
            "id": "proc-l1-academy-e1",
            "source": "proc-l1-academy-n1",
            "target": "proc-l1-academy-n2"
          },
          {
            "id": "proc-l1-academy-e2",
            "source": "proc-l1-academy-n2",
            "target": "proc-l1-academy-n3"
          }
        ]
      }
    },
    {
      "id": "proc-l2-lead-to-try",
      "name": "Lead → TRY (Маркетинг воронка)",
      "level": "L2",
      "parentId": "proc-l1-academy",
      "process_owner_role_profile_id": "role-cmo",
      "createdAt": "2025-12-16T12:00:00Z",
      "updatedAt": "2025-12-16T12:00:00Z",
      "passport": {
        "goal": "Конвертувати холодний трафік у відвідування пробного заняття.",
        "trigger": "Клік по рекламі",
        "inputs": [
          "Рекламний креатив",
          "Лендінг",
          "CRM"
        ],
        "outputs": [
          "Запис на TRY",
          "Відвідування TRY"
        ],
        "roleProfileIds": [
          "role-sales",
          "role-cmo"
        ],
        "steps": [
          "Захоплення ліда",
          "Кваліфікація",
          "Запис на пробне",
          "Нагадування"
        ],
        "controls": [
          "CPL Ліміти",
          "Скрипт дзвінка"
        ],
        "defects": [
          "Недодзвон",
          "No-show (неявка)"
        ],
        "wow": "Миттєва реакція (<5 хв)"
      },
      "flow": {
        "nodes": [
          {
            "id": "proc-l2-lead-to-try-n1",
            "type": "start-end",
            "data": {
              "label": "Новий лід",
              "roleProfileId": "role-cmo"
            },
            "position": {
              "x": 250,
              "y": 0
            }
          },
          {
            "id": "proc-l2-lead-to-try-n2",
            "type": "process",
            "data": {
              "label": "Обробка заявки",
              "roleProfileId": "role-sales"
            },
            "position": {
              "x": 250,
              "y": 120
            }
          },
          {
            "id": "proc-l2-lead-to-try-n3",
            "type": "start-end",
            "data": {
              "label": "Явка на TRY",
              "roleProfileId": "role-cmo"
            },
            "position": {
              "x": 250,
              "y": 240
            }
          }
        ],
        "edges": [
          {
            "id": "proc-l2-lead-to-try-e1",
            "source": "proc-l2-lead-to-try-n1",
            "target": "proc-l2-lead-to-try-n2"
          },
          {
            "id": "proc-l2-lead-to-try-e2",
            "source": "proc-l2-lead-to-try-n2",
            "target": "proc-l2-lead-to-try-n3"
          }
        ]
      }
    },
    {
      "id": "proc-l2-try-to-pay",
      "name": "TRY → Оплата (Продажі)",
      "level": "L2",
      "parentId": "proc-l1-academy",
      "process_owner_role_profile_id": "role-sales",
      "createdAt": "2025-12-16T12:00:00Z",
      "updatedAt": "2025-12-16T12:00:00Z",
      "passport": {
        "goal": "Конвертувати відвідувача пробного заняття в оплату курсу.",
        "trigger": "Завершення пробного заняття",
        "inputs": [
          "Фідбек після TRY",
          "Комерційна пропозиція",
          "Варіанти розстрочки"
        ],
        "outputs": [
          "Підписаний договір",
          "Оплата"
        ],
        "roleProfileIds": [
          "role-sales",
          "role-head-academy"
        ],
        "steps": [
          "Збір фідбеку",
          "Робота з запереченнями",
          "Оформлення договору",
          "Оплата"
        ],
        "controls": [
          "План продажів",
          "CRM активність"
        ],
        "defects": [
          "Відмова через ціну",
          "Втрата контакту"
        ],
        "wow": "Персональний підхід"
      },
      "flow": {
        "nodes": [
          {
            "id": "proc-l2-try-to-pay-n1",
            "type": "start-end",
            "data": {
              "label": "TRY Завершено",
              "roleProfileId": "role-sales"
            },
            "position": {
              "x": 250,
              "y": 0
            }
          },
          {
            "id": "proc-l2-try-to-pay-n2",
            "type": "process",
            "data": {
              "label": "Закриття угоди",
              "roleProfileId": "role-sales"
            },
            "position": {
              "x": 250,
              "y": 120
            }
          },
          {
            "id": "proc-l2-try-to-pay-n3",
            "type": "start-end",
            "data": {
              "label": "Гроші в касі",
              "roleProfileId": "role-sales"
            },
            "position": {
              "x": 250,
              "y": 240
            }
          }
        ],
        "edges": [
          {
            "id": "proc-l2-try-to-pay-e1",
            "source": "proc-l2-try-to-pay-n1",
            "target": "proc-l2-try-to-pay-n2"
          },
          {
            "id": "proc-l2-try-to-pay-e2",
            "source": "proc-l2-try-to-pay-n2",
            "target": "proc-l2-try-to-pay-n3"
          }
        ]
      }
    }
  ],
  "kpis": [
    {
      "id": "kpi-lead-try",
      "processId": "proc-l2-lead-to-try",
      "processName": "Lead → TRY",
      "items": [
        {
          "id": "k1",
          "name": "CPL (Ціна ліда)",
          "type": "leading",
          "formula": "Бюджет / Кількість лідів",
          "frequency": "Щоденно",
          "source": "Ads Manager"
        },
        {
          "id": "k2",
          "name": "Speed-to-Lead",
          "type": "leading",
          "formula": "Медіанний час до 1-го дзвінка",
          "frequency": "Щоденно",
          "source": "CRM"
        },
        {
          "id": "k3",
          "name": "Конверсія в запис",
          "type": "leading",
          "formula": "Записані / Ліди",
          "frequency": "Щотижня",
          "source": "CRM"
        },
        {
          "id": "k4",
          "name": "Show-up Rate (Явка)",
          "type": "leading",
          "formula": "Прийшли / Записались",
          "frequency": "Щотижня",
          "source": "CRM"
        }
      ]
    }
  ],
  "racis": [
    {
      "id": "raci-lead-try",
      "processId": "proc-l2-lead-to-try",
      "matrix": [
        {
          "activity": "Запуск рекламних кампаній",
          "roleProfileId": "role-cmo",
          "responsible": true,
          "accountable": true,
          "consulted": false,
          "informed": false
        },
        {
          "activity": "Перший контакт з лідом",
          "roleProfileId": "role-sales",
          "responsible": true,
          "accountable": false,
          "consulted": false,
          "informed": false
        },
        {
          "activity": "Контроль якості дзвінків",
          "roleProfileId": "role-coo",
          "responsible": false,
          "accountable": false,
          "consulted": false,
          "informed": true
        }
      ]
    }
  ],
  "people": [
    {
      "id": "person-leo",
      "fullName": "Леонардо Ді Капріо",
      "status": "active",
      "weeklyCapacityHours": 60,
      "roleProfileIds": [
        "role-ceo"
      ],
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000,
      "jobTitle": "CEO",
      "functionTeam": "Board"
    },
    {
      "id": "person-margot",
      "fullName": "Марго Роббі",
      "status": "active",
      "weeklyCapacityHours": 50,
      "roleProfileIds": [
        "role-coo"
      ],
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000,
      "jobTitle": "COO",
      "functionTeam": "Operations"
    },
    {
      "id": "person-brad",
      "fullName": "Бред Пітт",
      "status": "active",
      "weeklyCapacityHours": 40,
      "roleProfileIds": [
        "role-cmo"
      ],
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000,
      "jobTitle": "CMO",
      "functionTeam": "Growth"
    },
    {
      "id": "person-ryan",
      "fullName": "Раян Гослінг",
      "status": "active",
      "weeklyCapacityHours": 40,
      "roleProfileIds": [
        "role-sales"
      ],
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000,
      "jobTitle": "Sales Lead",
      "functionTeam": "Growth"
    },
    {
      "id": "person-scarlett",
      "fullName": "Скарлетт Йоганссон",
      "status": "active",
      "weeklyCapacityHours": 45,
      "roleProfileIds": [
        "role-head-academy"
      ],
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000,
      "jobTitle": "Head of Academy",
      "functionTeam": "Product"
    },
    {
      "id": "person-anne",
      "fullName": "Енн Гетевей",
      "status": "active",
      "weeklyCapacityHours": 40,
      "roleProfileIds": [
        "role-cc-lead"
      ],
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000,
      "jobTitle": "HR & Career Lead",
      "functionTeam": "People"
    }
  ],
  "assignments": [
    {
      "id": "assign-001",
      "personId": "person-leo",
      "processId": "proc-l0-ecosystem",
      "roleProfileId": "role-ceo",
      "allocationHours": 10,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "assign-002",
      "personId": "person-margot",
      "processId": "proc-l0-ecosystem",
      "roleProfileId": "role-coo",
      "allocationHours": 20,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "assign-003",
      "personId": "person-brad",
      "processId": "proc-l2-lead-to-try",
      "roleProfileId": "role-cmo",
      "allocationHours": 15,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "assign-004",
      "personId": "person-ryan",
      "processId": "proc-l2-try-to-pay",
      "roleProfileId": "role-sales",
      "allocationHours": 25,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "assign-005",
      "personId": "person-scarlett",
      "processId": "proc-l1-academy",
      "roleProfileId": "role-head-academy",
      "allocationHours": 30,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "assign-006",
      "personId": "person-anne",
      "processId": "proc-l0-ecosystem",
      "roleProfileId": "role-cc-lead",
      "allocationHours": 10,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    }
  ],
  "competencies": [
    {
      "id": "comp-process-design",
      "name": "Process Design & SOP",
      "slug": "process-design-sop",
      "category": "Operations",
      "description": "Вміння декомпозувати діяльність на процеси L0–L3 та створювати стандарти.",
      "levelScale": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "comp-kpi",
      "name": "KPI & Analytics",
      "slug": "kpi-analytics",
      "category": "Operations",
      "description": "Робота з даними, побудова дашбордів, аналіз метрик ефективності.",
      "levelScale": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "comp-sales",
      "name": "Consultative Sales",
      "slug": "consultative-sales",
      "category": "Growth",
      "description": "Продаж через виявлення потреб, робота з запереченнями, закриття угод.",
      "levelScale": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "comp-performance",
      "name": "Performance Marketing",
      "slug": "performance-marketing",
      "category": "Growth",
      "description": "Налаштування реклами (Meta/Google), оптимізація CPL/CAC/ROMI.",
      "levelScale": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "comp-curriculum",
      "name": "Curriculum Design",
      "slug": "curriculum-design",
      "category": "Academy",
      "description": "Розробка навчальних програм, рубрик оцінювання та стандартів якості.",
      "levelScale": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "comp-cx",
      "name": "Service & CX",
      "slug": "service-cx",
      "category": "Academy",
      "description": "Управління клієнтським досвідом, робота з NPS/CSAT.",
      "levelScale": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "comp-partnership",
      "name": "Partnership Management",
      "slug": "partnership-management",
      "category": "Career",
      "description": "Побудова довгострокових відносин з партнерами (B2B).",
      "levelScale": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "comp-leadership",
      "name": "Strategic Leadership",
      "slug": "strategic-leadership",
      "category": "Leadership",
      "description": "Вміння формувати візію та вести за собою команду.",
      "levelScale": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    }
  ],
  "onboardings": [
    {
      "id": "onb-001",
      "personId": "person-anne",
      "roleProfileId": "role-cc-lead",
      "items": [
        {
          "id": "onb-001-1",
          "title": "Ознайомитись з процесом працевлаштування випускників",
          "done": true,
          "source": "roleProfile"
        },
        {
          "id": "onb-001-2",
          "title": "Сформувати базу з 20 партнерів",
          "done": false,
          "source": "roleProfile"
        }
      ],
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    }
  ],
  "roleCompetencyRequirements": [
    {
      "id": "rcr-001",
      "roleId": "role-coo",
      "competencyId": "comp-process-design",
      "requiredLevel": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "rcr-002",
      "roleId": "role-coo",
      "competencyId": "comp-kpi",
      "requiredLevel": 4,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "rcr-003",
      "roleId": "role-cmo",
      "competencyId": "comp-performance",
      "requiredLevel": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "rcr-005",
      "roleId": "role-sales",
      "competencyId": "comp-sales",
      "requiredLevel": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "rcr-007",
      "roleId": "role-head-academy",
      "competencyId": "comp-curriculum",
      "requiredLevel": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "rcr-013",
      "roleId": "role-ceo",
      "competencyId": "comp-leadership",
      "requiredLevel": 5,
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    }
  ],
  "personCompetencyAssessments": [
    {
      "id": "pca-001",
      "personId": "person-margot",
      "competencyId": "comp-process-design",
      "assessedLevel": 5,
      "assessor": "self",
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "pca-002",
      "personId": "person-brad",
      "competencyId": "comp-performance",
      "assessedLevel": 4,
      "assessor": "self",
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "pca-003",
      "personId": "person-ryan",
      "competencyId": "comp-sales",
      "assessedLevel": 5,
      "assessor": "self",
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    },
    {
      "id": "pca-004",
      "personId": "person-leo",
      "competencyId": "comp-leadership",
      "assessedLevel": 5,
      "assessor": "self",
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    }
  ],
  "developmentPlans": [
    {
      "id": "dev-001",
      "personId": "person-brad",
      "items": [
        {
          "id": "dev-item-001-1",
          "competencyId": "comp-kpi",
          "targetLevel": 3,
          "actions": [
            {
              "id": "dev-act-001-1a",
              "title": "Налаштувати наскрізну аналітику",
              "done": false
            }
          ]
        }
      ],
      "createdAt": 1765886400000,
      "updatedAt": 1765886400000
    }
  ]
};
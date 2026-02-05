import { taskBugFix } from './projectsData'

const currentDate = new Date()

export const projectData = {
    projectOverview: {
        ongoingProject: 12,
        projectCompleted: 68,
        upcomingProject: 7,
    },

    taskOverview: {
        weekly: {
            onGoing: 126,
            finished: 87,
            total: 213,
            series: [
                { name: 'On Going', data: [45, 52, 68, 84, 103, 112, 126] },
                { name: 'Finished', data: [35, 41, 62, 62, 75, 81, 87] },
            ],
            range: ['21 Jan', '22 Jan', '23 Jan', '24 Jan', '25 Jan', '26 Jan', '27 Jan'],
        },
        daily: {
            onGoing: 25,
            finished: 18,
            total: 43,
            series: [
                { name: 'On Going', data: [15, 20, 23, 24, 25] },
                { name: 'Finished', data: [10, 12, 15, 17, 18] },
            ],
            range: ['08:00', '12:00', '16:00', '20:00', '24:00'],
        },
    },

    currentTasks: taskBugFix,

    schedule: [
        // =======================
        // DESIGN → PENDING TASK
        // =======================
        {
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 8),
            name: 'Pending Task',
            id: 'fd521fec-35bb-4c84-abc7-df590afc9076',
            progress: 40,
            type: 'project',
            hideChildren: false,
            displayOrder: 1,
            barVariant: 'overallDesign',
        },

        // 🔴 CRITICAL (1st)
        {
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 12),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 20),
            name: 'Critical',
            id: '7d59bda8-c78e-4b7d-b66d-a5862f4c2644',
            progress: 10,
            type: 'task',
            project: 'fd521fec-35bb-4c84-abc7-df590afc9076',
            displayOrder: 2,
            barVariant: 'design',
        },

        // 🟠 HIGH (2nd)
        {
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 2, 12, 28),
            name: 'High',
            id: '2102bc55-6b7a-4218-b5d8-ed9ecc5fc737',
            progress: 85,
            type: 'task',
            project: 'fd521fec-35bb-4c84-abc7-df590afc9076',
            displayOrder: 3,
            barVariant: 'design',
        },

        // 🟡 MEDIUM (3rd)
        {
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 2),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 4, 0, 0),
            name: 'Medium',
            id: 'ae9ebb76-5241-4c24-a921-b4b704a7edbd',
            progress: 35,
            dependencies: ['2102bc55-6b7a-4218-b5d8-ed9ecc5fc737'],
            type: 'task',
            project: 'fd521fec-35bb-4c84-abc7-df590afc9076',
            displayOrder: 4,
            barVariant: 'design',
        },

        // 🟢 LOW (4th)
        {
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 4),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 8, 0, 0),
            name: 'Low',
            id: '4bd47b1d-bb51-40f4-843e-0e4dd632b5e7',
            progress: 60,
            dependencies: ['ae9ebb76-5241-4c24-a921-b4b704a7edbd'],
            type: 'task',
            project: 'fd521fec-35bb-4c84-abc7-df590afc9076',
            displayOrder: 5,
            barVariant: 'design',
        },

        // ===========================
        // DEVELOPMENT → REVIEW PENDING
        // ===========================
        {
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 6),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 20),
            name: 'Review Pending',
            id: '96c97159-aaff-45d0-b874-74e4aa059b0f',
            progress: 40,
            type: 'project',
            hideChildren: false,
            displayOrder: 6,
            barVariant: 'overallDevelopment',
        },

        {
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 6),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 9),
            name: 'Review pending by me',
            id: '3209fd05-a73d-4947-84d9-cd0f6a286238',
            progress: 20,
            type: 'task',
            project: '96c97159-aaff-45d0-b874-74e4aa059b0f',
            displayOrder: 7,
            barVariant: 'development',
        },

        {
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 9),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 15),
            name: 'Review pending by team',
            id: '68b2a36f-74b3-432a-a7f5-ec66db501514',
            progress: 10,
            type: 'task',
            project: '96c97159-aaff-45d0-b874-74e4aa059b0f',
            displayOrder: 8,
            barVariant: 'development',
        },
    ],
}

export const customerActivityLog = []

export const logData = [
    {
        id: '1',
        date: 1706440200,
        events: [
            {
                type: 'UPDATE-TASK',
                dateTime: 1706456400,
                taskNo: '#11028',
                status: 0,
                userName: 'System Admin',
                userImg: '',
            },
            {
                type: 'COMMENT',
                dateTime: 1706455200,
                taskNo: '#11028',
                userName: 'Gaurav',
                comment: `I have updated the Task Detail Modal as requested. It is now fully responsive.`,
            },
            {
                type: 'ADD-TAGS-TO-TASK',
                dateTime: 1706454000,
                taskNo: '#11028',
                userName: 'Admin',
                tags: ['Priority', 'Requirement'],
            },
            {
                type: 'ADD-FILES-TO-TASK',
                dateTime: 1706452800,
                taskNo: '#11015',
                userName: 'Gaurav',
                files: ['Task Manager_v1_screenshot.png'],
            },
            {
                type: 'COMMENT-MENTION',
                dateTime: 1706451600,
                taskNo: '#11015',
                userName: 'System Admin',
                comment: `<strong>@Gaurav</strong> Please finalise task #11015 by tomorrow morning.`,
            },
            {
                type: 'ASSIGN-TASK',
                dateTime: 1706450400,
                taskNo: '#11015',
                userName: 'Admin',
                assignee: 'Gaurav',
            },
        ],
    },
]

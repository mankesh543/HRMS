const standardAccessors = [
    { label: 'Add', value: 'create' },
    { label: 'View', value: 'view' },
    { label: 'Edit', value: 'edit' },
    { label: 'Copy', value: 'copy' },
    { label: 'Delete', value: 'delete' },
    { label: 'More Options', value: 'bulk' },
    { label: 'Upload', value: 'upload' },
    { label: 'Download', value: 'download' },
]

export const accessModules = [
    {
        id: 'organization',
        name: 'Organization',
        category: 'Organization',
        description: 'Manage organization status',
        accessor: standardAccessors,
    },
    {
        id: 'project',
        name: 'Project',
        category: 'Project',
        description: 'Manage project status',
        accessor: standardAccessors,
    },
    {
        id: 'team',
        name: 'Team',
        category: 'Team',
        description: 'Manage team access',
        accessor: standardAccessors,
    },
    {
        id: 'group',
        name: 'Group',
        category: 'Group',
        description: 'Manage user groups',
        accessor: standardAccessors,
    },
    {
        id: 'ip_address',
        name: 'IP Address',
        category: 'IP Address',
        description: 'Manage IP address whitelist',
        accessor: standardAccessors,
    },
    {
        id: 'task',
        name: 'Task',
        category: 'Tasks',
        description: 'Manage tasks',
        accessor: standardAccessors,
    },
    {
        id: 'task_advance',
        name: 'Task Advance',
        category: 'Tasks',
        description: 'Advanced task management',
        accessor: [
            { label: 'Self', value: 'self' },
            { label: 'to others', value: 'others' },
            { label: 'to groups', value: 'groups' },
        ],
    },
    {
        id: 'settings',
        name: 'Settings',
        category: 'Settings',
        description: 'Manage system settings',
        accessor: [
            { label: 'Change Theme', value: 'theme' },
        ],
    },
    // Others section - Combined module with all sub-features as accessors
    {
        id: 'others',
        name: 'Others',
        category: 'Others',
        description: 'Access Calendar, AI, File Manager, Mail & Chat',
        accessor: [
            { label: 'Calendar', value: 'calendar' },
            { label: 'AI', value: 'ai' },
            { label: 'File Manager', value: 'fileManager' },
            { label: 'Mail', value: 'mail' },
            { label: 'Chat', value: 'chat' },
        ],
    },
]

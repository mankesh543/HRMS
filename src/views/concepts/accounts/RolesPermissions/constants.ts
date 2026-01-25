const standardAccessors = [
    { label: 'Add', value: 'add' },
    { label: 'View', value: 'view' },
    { label: 'Edit', value: 'edit' },
    { label: 'Delete', value: 'delete' },
    { label: 'Bulk Action', value: 'bulk' },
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
        id: 'users',
        name: 'Users',
        category: 'Users',
        description: 'Manage user access',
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
]

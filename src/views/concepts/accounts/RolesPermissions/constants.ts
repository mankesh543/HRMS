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
        // description: 'Manage client group entities and their properties',
        accessor: standardAccessors,
    },
    // {
    //     id: 'client_company',
    //     name: 'Client Company',
    //     category: 'Organisation',
    //     // description: 'Administration of client companies and relationships',
    //     accessor: standardAccessors,
    // },
    // {
    //     id: 'client_location',
    //     name: 'Client Location',
    //     category: 'Organisation',
    //     // description: 'Management of geographical client locations',
    //     accessor: standardAccessors,
    // },
    // {
    //     id: 'client_sublocation',
    //     name: 'Client SubLocation',
    //     category: 'Organisation',
    //     // description: 'Fine-grained location management for clients',
    //     accessor: standardAccessors,
    // },
    {
        id: 'project',
        name: 'Project',
        category: 'Project',
        // description: 'Oversight and management of active projects',
        accessor: standardAccessors,
    },
    {
        id: 'users',
        name: 'Users',
        category: 'Users',
        // description: 'Control user access levels and profiles',
        accessor: standardAccessors,
    },
    {
        id: 'group',
        name: 'Group',
        category: 'Group',
        // description: 'Manage user groupings and collective permissions',
        accessor: standardAccessors,
    },
    {
        id: 'ip_address',
        name: 'IP Address',
        category: 'IP Address',
        // description: 'Whitelist and manage network access via IP',
        accessor: standardAccessors,
    },
    {
        id: 'task',
        name: 'Task',
        category: 'Tasks',
        // description: 'Task assignment and tracking management',
        accessor: standardAccessors,
    },
    {
        id: 'task_advance',
        name: 'Task Advance',
        category: 'Tasks',
        // description: 'Advanced task controls for delegation and hierarchy',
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
        accessor: [
            { label: 'Change Theme', value: 'theme' },
        ],
    },
]

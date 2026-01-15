import { ClientGroup } from '@/services/ClientGroupService'

export const clientGroupData: ClientGroup[] = [
    {
        id: '1',
        groupNo: 'GRP-001',
        groupName: 'Global Markets',
        groupCode: 'GM01',
        country: 'USA',
        status: 'ACTIVE',
        createdAt: '2024-01-01T10:00:00Z',
        updatedAt: '2024-01-01T10:00:00Z',
    },
    {
        id: '2',
        groupNo: 'GRP-002',
        groupName: 'European Ventures',
        groupCode: 'EV02',
        country: 'UK',
        status: 'ACTIVE',
        createdAt: '2024-01-02T10:00:00Z',
        updatedAt: '2024-01-02T10:00:00Z',
    },
    {
        id: '3',
        groupNo: 'GRP-003',
        groupName: 'APAC Trading',
        groupCode: 'AT03',
        country: 'Singapore',
        status: 'INACTIVE',
        createdAt: '2024-01-03T10:00:00Z',
        updatedAt: '2024-01-03T10:00:00Z',
    },
]

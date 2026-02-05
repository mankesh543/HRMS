import React from 'react'
import { useSessionUser } from '@/store/authStore'
import { usePermission } from '@/utils/hooks/usePermission'
import { Button } from '@/components/ui'

const PermissionTester = () => {
    const { user } = useSessionUser()
    const { hasPermission, refreshPermissions } = usePermission()
    
    if (!user || user.role !== 'Manager') {
        return (
            <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-blue-800">This component is only for Manager role testing</p>
                <p className="text-sm text-blue-600">Current role: {user?.role || 'Not logged in'}</p>
            </div>
        )
    }

    const testPermissions = [
        { module: 'team', action: 'add', label: 'Team Add' },
        { module: 'teams', action: 'add', label: 'Teams Add' }, 
        { module: 'organization', action: 'add', label: 'Organization Add' },
        { module: 'project', action: 'add', label: 'Project Add' },
        { module: 'team', action: 'view', label: 'Team View' },
        { module: 'team', action: 'edit', label: 'Team Edit' },
        { module: 'team', action: 'delete', label: 'Team Delete' },
    ]

    const handleRefreshPermissions = async () => {
        console.log('🔄 Refreshing permissions...')
        const result = await refreshPermissions()
        if (result) {
            console.log('✅ Permissions refreshed successfully')
        } else {
            console.log('❌ Failed to refresh permissions')
        }
    }

    return (
        <div className="p-6 bg-white rounded-lg shadow-lg">
            <h2 className="text-xl font-bold mb-4">Manager Permission Tester</h2>
            
            <div className="mb-4">
                <Button onClick={handleRefreshPermissions} className="bg-blue-500 hover:bg-blue-600">
                    🔄 Refresh Permissions
                </Button>
            </div>
            
            <div className="mb-4">
                <h3 className="text-lg font-semibold mb-2">Current User:</h3>
                <p>Name: {user.name}</p>
                <p>Role: {user.role}</p>
                <p>Email: {user.email}</p>
            </div>

            <div className="mb-4">
                <h3 className="text-lg font-semibold mb-2">Raw Permissions:</h3>
                <pre className="bg-gray-100 p-2 rounded text-sm overflow-auto max-h-40">
                    {JSON.stringify(user.permissions, null, 2)}
                </pre>
            </div>

            <div>
                <h3 className="text-lg font-semibold mb-2">Permission Tests:</h3>
                <div className="grid grid-cols-2 gap-2">
                    {testPermissions.map((test, index) => {
                        const hasAccess = hasPermission(test.module, test.action)
                        return (
                            <div 
                                key={index} 
                                className={`p-2 rounded border ${hasAccess 
                                    ? 'bg-green-50 border-green-300 text-green-800' 
                                    : 'bg-red-50 border-red-300 text-red-800'
                                }`}
                            >
                                <span className={hasAccess ? '✅' : '❌'}></span> {test.label}
                                <div className="text-xs opacity-70">{test.module}.{test.action}</div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

export default PermissionTester